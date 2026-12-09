import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { Chave } from './chave.entity';
import { StatusChave } from '../common/enums/status-chave.enum';

export interface ParametrosListagemChaves {
  page: number;
  limit: number;
  status?: StatusChave;
  ativo?: boolean;
  busca?: string;
}

export interface ListaChavesCache {
  data: Chave[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

const TTL_PADRAO_MS = 30_000;

@Injectable()
export class ChavesCacheService {
  private readonly logger = new Logger(ChavesCacheService.name);
  private readonly ttlMs: number;
  private versaoListas = 1;

  constructor(
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
    configService: ConfigService,
  ) {
    const configurado = Number(
      configService.get<string>('CACHE_TTL_CHAVES_MS') ?? '',
    );
    this.ttlMs =
      Number.isFinite(configurado) && configurado > 0
        ? configurado
        : TTL_PADRAO_MS;
  }

  private chaveDetalhe(id: number): string {
    return `chaves:detalhe:${id}`;
  }

  private chaveLista(parametros: ParametrosListagemChaves): string {
    return [
      'chaves:lista',
      `v${this.versaoListas}`,
      `page=${parametros.page}`,
      `limit=${parametros.limit}`,
      `status=${parametros.status ?? '-'}`,
      `ativo=${parametros.ativo ?? '-'}`,
    ].join(':');
  }

  private permiteCache(parametros: ParametrosListagemChaves): boolean {
    return !parametros.busca?.trim();
  }

  async obterDetalhe(id: number): Promise<Chave | undefined> {
    const chave = this.chaveDetalhe(id);
    const valor = await this.cache.get<Chave>(chave);
    if (valor !== undefined && valor !== null) {
      this.logger.debug(`CACHE HIT ${chave}`);
      return valor;
    }
    this.logger.debug(`CACHE MISS ${chave}`);
    return undefined;
  }

  async guardarDetalhe(id: number, chave: Chave): Promise<void> {
    await this.cache.set(this.chaveDetalhe(id), chave, this.ttlMs);
  }

  async obterLista(
    parametros: ParametrosListagemChaves,
  ): Promise<ListaChavesCache | undefined> {
    if (!this.permiteCache(parametros)) return undefined;

    const chave = this.chaveLista(parametros);
    const valor = await this.cache.get<ListaChavesCache>(chave);
    if (valor !== undefined && valor !== null) {
      this.logger.debug(`CACHE HIT ${chave}`);
      return valor;
    }
    this.logger.debug(`CACHE MISS ${chave}`);
    return undefined;
  }

  async guardarLista(
    parametros: ParametrosListagemChaves,
    valor: ListaChavesCache,
  ): Promise<void> {
    if (!this.permiteCache(parametros)) return;
    await this.cache.set(this.chaveLista(parametros), valor, this.ttlMs);
  }

  async invalidarChave(id: number): Promise<void> {
    await this.cache.del(this.chaveDetalhe(id));
    this.versaoListas += 1;
    this.logger.debug(
      `CACHE INVALIDADO ${this.chaveDetalhe(id)} (listas v${this.versaoListas})`,
    );
  }

  invalidarListas(): Promise<void> {
    this.versaoListas += 1;
    this.logger.debug(
      `CACHE INVALIDADO listas de chaves (v${this.versaoListas})`,
    );
    return Promise.resolve();
  }
}
