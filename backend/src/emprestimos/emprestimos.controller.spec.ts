import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { EmprestimosController } from './emprestimos.controller';
import { EmprestimosService } from './emprestimos.service';
import { Emprestimo } from './emprestimo.entity';
import { ChavesService } from '../chaves/chaves.service';
import { ChavesCacheService } from '../chaves/chaves-cache.service';
import { SolicitantesService } from '../solicitantes/solicitantes.service';
import { AuthService } from '../auth/auth.service';

describe('EmprestimosController', () => {
  let controller: EmprestimosController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EmprestimosController],
      providers: [
        EmprestimosService,
        { provide: getRepositoryToken(Emprestimo), useValue: {} },
        { provide: ChavesService, useValue: {} },
        {
          provide: ChavesCacheService,
          useValue: { invalidarChave: jest.fn() },
        },
        { provide: SolicitantesService, useValue: {} },
        { provide: JwtService, useValue: {} },
        { provide: AuthService, useValue: {} },
      ],
    }).compile();

    controller = module.get<EmprestimosController>(EmprestimosController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
