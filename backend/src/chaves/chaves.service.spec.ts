import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ChavesService } from './chaves.service';
import { ChavesCacheService } from './chaves-cache.service';
import { Chave } from './chave.entity';
import { Emprestimo } from '../emprestimos/emprestimo.entity';
import { ListarChavesQueryDto } from './dto/listar-chaves.query.dto';
import { NaoEncontradoException } from '../common/exceptions/app.exception';

describe('ChavesService', () => {
  let service: ChavesService;
  let repo: Record<string, jest.Mock>;
  let emprestimoRepo: Record<string, jest.Mock>;
  let cache: {
    obterDetalhe: jest.Mock;
    guardarDetalhe: jest.Mock;
    obterLista: jest.Mock;
    guardarLista: jest.Mock;
    invalidarChave: jest.Mock;
    invalidarListas: jest.Mock;
  };

  const query = (): ListarChavesQueryDto =>
    Object.assign(new ListarChavesQueryDto(), { page: 1, limit: 20 });

  beforeEach(async () => {
    repo = {
      createQueryBuilder: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
    };
    emprestimoRepo = { exists: jest.fn() };
    cache = {
      obterDetalhe: jest.fn(),
      guardarDetalhe: jest.fn(),
      obterLista: jest.fn(),
      guardarLista: jest.fn(),
      invalidarChave: jest.fn(),
      invalidarListas: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ChavesService,
        { provide: getRepositoryToken(Chave), useValue: repo },
        { provide: getRepositoryToken(Emprestimo), useValue: emprestimoRepo },
        { provide: ChavesCacheService, useValue: cache },
      ],
    }).compile();

    service = module.get<ChavesService>(ChavesService);
  });

  function queryBuilderDeListagem(data: Chave[], total: number) {
    return {
      andWhere: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      addOrderBy: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      take: jest.fn().mockReturnThis(),
      getManyAndCount: jest.fn().mockResolvedValue([data, total]),
    };
  }

  it('devolve a listagem do cache sem consultar o repositório', async () => {
    const lista = {
      data: [{ id: 1 } as Chave],
      meta: { page: 1, limit: 20, total: 1, totalPages: 1 },
    };
    cache.obterLista.mockResolvedValue(lista);

    const resultado = await service.listar(query());

    expect(resultado).toBe(lista);
    expect(repo.createQueryBuilder).not.toHaveBeenCalled();
    expect(cache.obterLista).toHaveBeenCalledWith({
      page: 1,
      limit: 20,
      status: undefined,
      ativo: undefined,
      busca: undefined,
    });
  });

  it('consulta o banco e grava a listagem no cache em um miss', async () => {
    const chave = { id: 1 } as Chave;
    const qb = queryBuilderDeListagem([chave], 1);
    cache.obterLista.mockResolvedValue(undefined);
    repo.createQueryBuilder.mockReturnValue(qb);

    const resultado = await service.listar(query());

    expect(resultado).toEqual({
      data: [chave],
      meta: { page: 1, limit: 20, total: 1, totalPages: 1 },
    });
    expect(cache.guardarLista).toHaveBeenCalledWith(
      {
        page: 1,
        limit: 20,
        status: undefined,
        ativo: undefined,
        busca: undefined,
      },
      resultado,
    );
  });

  it('devolve o detalhe do cache sem consultar o repositório', async () => {
    const chave = { id: 1, codigo: 'LAB-01' } as Chave;
    cache.obterDetalhe.mockResolvedValue(chave);

    await expect(service.buscar(1)).resolves.toBe(chave);
    expect(repo.findOne).not.toHaveBeenCalled();
  });

  it('consulta o banco e grava o detalhe no cache em um miss', async () => {
    const chave = { id: 1, codigo: 'LAB-01' } as Chave;
    cache.obterDetalhe.mockResolvedValue(undefined);
    repo.findOne.mockResolvedValue(chave);

    await expect(service.buscar(1)).resolves.toBe(chave);
    expect(cache.guardarDetalhe).toHaveBeenCalledWith(1, chave);
  });

  it('não grava no cache quando a chave não existe', async () => {
    cache.obterDetalhe.mockResolvedValue(undefined);
    repo.findOne.mockResolvedValue(null);

    await expect(service.buscar(999)).rejects.toBeInstanceOf(
      NaoEncontradoException,
    );
    expect(cache.guardarDetalhe).not.toHaveBeenCalled();
  });

  it('invalida as listas ao criar uma chave', async () => {
    const chave = { id: 1, codigo: 'LAB-01' } as Chave;
    repo.createQueryBuilder.mockReturnValue({
      where: jest.fn().mockReturnThis(),
      getOne: jest.fn().mockResolvedValue(null),
    });
    repo.create.mockReturnValue(chave);
    repo.save.mockResolvedValue(chave);

    await service.criar({
      codigo: 'LAB-01',
      descricao: 'Laboratório',
      localizacao: 'Bloco A',
    });

    expect(cache.invalidarListas).toHaveBeenCalled();
  });

  it('invalida o detalhe e as listas ao atualizar uma chave', async () => {
    const chave = { id: 1, codigo: 'LAB-01', ativo: true } as Chave;
    repo.findOne.mockResolvedValue(chave);
    repo.save.mockResolvedValue(chave);

    await service.atualizar(1, { descricao: 'Nova descrição' });

    expect(cache.invalidarChave).toHaveBeenCalledWith(1);
  });

  it('invalida o detalhe e as listas ao inativar uma chave', async () => {
    const chave = { id: 1, codigo: 'LAB-01', ativo: true } as Chave;
    repo.findOne.mockResolvedValue(chave);
    emprestimoRepo.exists.mockResolvedValue(false);
    repo.save.mockResolvedValue(chave);

    await service.inativar(1);

    expect(cache.invalidarChave).toHaveBeenCalledWith(1);
  });
});
