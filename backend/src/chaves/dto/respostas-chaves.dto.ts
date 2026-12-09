import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationMetaDto } from '../../common/dto/pagination-meta.dto';
import { StatusChave } from '../../common/enums/status-chave.enum';

export class ChaveResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'LAB-01' })
  codigo: string;

  @ApiPropertyOptional({ example: 'Chave do laboratório 1', nullable: true })
  descricao: string | null;

  @ApiPropertyOptional({ example: 'Bloco A', nullable: true })
  localizacao: string | null;

  @ApiProperty({ enum: StatusChave, example: StatusChave.DISPONIVEL })
  status: StatusChave;

  @ApiProperty({ example: '2026-01-01T10:00:00.000Z' })
  dataCadastro: Date;

  @ApiProperty({ example: true })
  ativo: boolean;
}

export class ListaChavesResponseDto {
  @ApiProperty({ type: () => [ChaveResponseDto] })
  data: ChaveResponseDto[];

  @ApiProperty({ type: PaginationMetaDto })
  meta: PaginationMetaDto;
}

export class MensagemImportacaoResponseDto {
  @ApiPropertyOptional({ example: 'codigo', nullable: true })
  campo?: string;

  @ApiProperty({ example: 'codigo é obrigatório.' })
  mensagem: string;
}

export class DadosImportacaoChaveResponseDto {
  @ApiProperty({ example: 'LAB-01' })
  codigo: string;

  @ApiProperty({ example: 'Chave do laboratório 1' })
  descricao: string;

  @ApiProperty({ example: 'Bloco A' })
  localizacao: string;
}

export class LinhaPreviaChaveResponseDto {
  @ApiProperty({ example: 2 })
  linha: number;

  @ApiProperty({ type: DadosImportacaoChaveResponseDto })
  dados: DadosImportacaoChaveResponseDto;

  @ApiProperty({ enum: ['NOVO', 'DUPLICADO', 'ERRO'], example: 'NOVO' })
  status: 'NOVO' | 'DUPLICADO' | 'ERRO';

  @ApiProperty({ type: () => [MensagemImportacaoResponseDto] })
  mensagens: MensagemImportacaoResponseDto[];
}

export class ResumoPreviaImportacaoResponseDto {
  @ApiProperty({ example: 10 })
  novos: number;

  @ApiProperty({ example: 2 })
  duplicados: number;

  @ApiProperty({ example: 1 })
  erros: number;
}

export class PreviaImportacaoChavesResponseDto {
  @ApiProperty({ example: 13 })
  total: number;

  @ApiProperty({ type: ResumoPreviaImportacaoResponseDto })
  resumo: ResumoPreviaImportacaoResponseDto;

  @ApiProperty({ type: () => [LinhaPreviaChaveResponseDto] })
  linhas: LinhaPreviaChaveResponseDto[];
}

export class OcorrenciaImportacaoResponseDto {
  @ApiProperty({ example: 2 })
  linha: number;

  @ApiProperty({ enum: ['IGNORADO', 'ERRO'], example: 'IGNORADO' })
  status: 'IGNORADO' | 'ERRO';

  @ApiProperty({ example: 'LAB-01' })
  identificador: string;

  @ApiProperty({ type: () => [MensagemImportacaoResponseDto] })
  mensagens: MensagemImportacaoResponseDto[];
}

export class RelatorioImportacaoChavesResponseDto {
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
