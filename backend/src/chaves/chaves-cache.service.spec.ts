import { ConfigService } from '@nestjs/config';
import type { Cache } from 'cache-manager';
import { Chave } from './chave.entity';
import {
  ChavesCacheService,
  type ListaChavesCache,
  type ParametrosListagemChaves,
} from './chaves-cache.service';

class FakeCache {
  valores = new Map<string, unknown>();
  ttlPorChave = new Map<string, number | undefined>();
  buscas: string[] = [];

  get<T>(chave: string): Promise<T | null> {
    this.buscas.push(chave);
    return Promise.resolve((this.valores.get(chave) as T | undefined) ?? null);
  }

  set<T>(chave: string, valor: T, ttl?: number): Promise<T> {
    this.valores.set(chave, valor);
    this.ttlPorChave.set(chave, ttl);
    return Promise.resolve(valor);
  }

  del(chave: string): Promise<boolean> {
    return Promise.resolve(this.valores.delete(chave));
  }
}

const parametros: ParametrosListagemChaves = { page: 1, limit: 20 };

describe('ChavesCacheService', () => {
  let cache: FakeCache;
  let service: ChavesCacheService;

  function criarServico(ttlConfigurado?: string): ChavesCacheService {
    const configService = {
      get: jest.fn().mockReturnValue(ttlConfigurado),
    } as unknown as ConfigService;
    return new ChavesCacheService(cache as unknown as Cache, configService);
  }

  beforeEach(() => {
    cache = new FakeCache();
    service = criarServico();
  });

  it('devolve undefined quando o detalhe não está no cache', async () => {
    await expect(service.obterDetalhe(1)).resolves.toBeUndefined();
    expect(cache.buscas).toEqual(['chaves:detalhe:1']);
  });

  it('guarda e recupera o detalhe com o TTL padrão de 30 segundos', async () => {
    const chave = { id: 1, codigo: 'LAB-01' } as Chave;

    await service.guardarDetalhe(1, chave);

    expect(cache.ttlPorChave.get('chaves:detalhe:1')).toBe(30_000);
    await expect(service.obterDetalhe(1)).resolves.toBe(chave);
  });

  it('usa CACHE_TTL_CHAVES_MS quando configurado', async () => {
    const comTtlCustomizado = criarServico('1000');
    const chave = { id: 1 } as Chave;

    await comTtlCustomizado.guardarDetalhe(1, chave);

    expect(cache.ttlPorChave.get('chaves:detalhe:1')).toBe(1000);
  });

  it('guarda e recupera a lista com os mesmos parâmetros', async () => {
    const lista: ListaChavesCache = {
      data: [{ id: 1 } as Chave],
      meta: { page: 1, limit: 20, total: 1, totalPages: 1 },
    };

    await service.guardarLista(parametros, lista);

    await expect(service.obterLista(parametros)).resolves.toBe(lista);
  });

  it('remove o detalhe e invalida as listas ao invalidar a chave', async () => {
    const chave = { id: 1 } as Chave;
    const lista: ListaChavesCache = {
      data: [chave],
      meta: { page: 1, limit: 20, total: 1, totalPages: 1 },
    };
    await service.guardarDetalhe(1, chave);
    await service.guardarLista(parametros, lista);

    await service.invalidarChave(1);

    await expect(service.obterDetalhe(1)).resolves.toBeUndefined();
    await expect(service.obterLista(parametros)).resolves.toBeUndefined();
  });

  it('invalida as listas sem apagar o detalhe', async () => {
    const chave = { id: 1 } as Chave;
    await service.guardarDetalhe(1, chave);
    await service.guardarLista(parametros, {
      data: [chave],
      meta: { page: 1, limit: 20, total: 1, totalPages: 1 },
    });

    await service.invalidarListas();

    await expect(service.obterDetalhe(1)).resolves.toBe(chave);
    await expect(service.obterLista(parametros)).resolves.toBeUndefined();
  });

  it('não cacheia listas com busca livre', async () => {
    const comBusca = { ...parametros, busca: 'lab' };
    const lista: ListaChavesCache = {
      data: [],
      meta: { page: 1, limit: 20, total: 0, totalPages: 0 },
    };

    await service.guardarLista(comBusca, lista);

    expect(cache.valores.size).toBe(0);
    await expect(service.obterLista(comBusca)).resolves.toBeUndefined();
  });
});
