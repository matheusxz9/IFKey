import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationMetaDto } from '../../common/dto/pagination-meta.dto';
import { TipoSolicitante } from '../../common/enums/tipo-solicitante.enum';
import {
  MensagemImportacaoResponseDto,
  OcorrenciaImportacaoResponseDto,
  ResumoPreviaImportacaoResponseDto,
} from '../../chaves/dto/respostas-chaves.dto';

export class SolicitanteResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'Maria Souza' })
  nome: string;

  @ApiProperty({ enum: TipoSolicitante, example: TipoSolicitante.ALUNO })
  tipo: TipoSolicitante;

  @ApiProperty({ example: '20251038060031' })
  matricula: string;

  @ApiPropertyOptional({
    example: 'maria@escolar.ifrn.edu.br',
    nullable: true,
  })
  contato: string | null;

  @ApiProperty({ example: true })
  ativo: boolean;
}

export class ListaSolicitantesResponseDto {
  @ApiProperty({ type: () => [SolicitanteResponseDto] })
  data: SolicitanteResponseDto[];

  @ApiProperty({ type: PaginationMetaDto })
  meta: PaginationMetaDto;
}

export class DadosImportacaoSolicitanteResponseDto {
  @ApiProperty({ example: 'Maria Souza' })
  nome: string;

  @ApiProperty({ enum: TipoSolicitante, example: TipoSolicitante.ALUNO })
  tipo: TipoSolicitante;

  @ApiProperty({ example: '20251038060031' })
  matricula: string;

  @ApiPropertyOptional({
    example: 'maria@escolar.ifrn.edu.br',
    nullable: true,
  })
  contato: string | null;
}

export class LinhaPreviaSolicitanteResponseDto {
  @ApiProperty({ example: 2 })
  linha: number;

  @ApiProperty({ type: DadosImportacaoSolicitanteResponseDto })
  dados: DadosImportacaoSolicitanteResponseDto;

  @ApiProperty({ enum: ['NOVO', 'DUPLICADO', 'ERRO'], example: 'NOVO' })
  status: 'NOVO' | 'DUPLICADO' | 'ERRO';

  @ApiProperty({ type: () => [MensagemImportacaoResponseDto] })
  mensagens: MensagemImportacaoResponseDto[];
}

export class PreviaImportacaoSolicitantesResponseDto {
  @ApiProperty({ example: 13 })
  total: number;

  @ApiProperty({ type: ResumoPreviaImportacaoResponseDto })
  resumo: ResumoPreviaImportacaoResponseDto;

  @ApiProperty({ type: () => [LinhaPreviaSolicitanteResponseDto] })
  linhas: LinhaPreviaSolicitanteResponseDto[];
}

export class RelatorioImportacaoSolicitantesResponseDto {
  @ApiProperty({ example: 13 })
  total: number;

  @ApiProperty({ example: 10 })
  criados: number;

  @ApiProperty({ example: 2 })
  ignorados: number;

  @ApiProperty({ example: 1 })
  erros: number;

  @ApiProperty({ type: () => [OcorrenciaImportacaoResponseDto] })
  ocorrencias: OcorrenciaImportacaoResponseDto[];
}
