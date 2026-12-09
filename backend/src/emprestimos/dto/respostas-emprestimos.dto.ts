import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationMetaDto } from '../../common/dto/pagination-meta.dto';
import { StatusEmprestimo } from '../../common/enums/status-emprestimo.enum';
import { TipoSolicitante } from '../../common/enums/tipo-solicitante.enum';

export class PessoaEmprestimoResponseDto {
  @ApiProperty({ example: 7 })
  id: number;

  @ApiProperty({ example: 'Maria Souza' })
  nome: string;

  @ApiProperty({ example: '20251038060031' })
  matricula: string;

  @ApiProperty({ enum: [...Object.values(TipoSolicitante), 'SOLICITANTE'] })
  tipo: string;
}

export class ChaveResumoEmprestimoResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'LAB-01' })
  codigo: string;

  @ApiPropertyOptional({ example: 'Chave do laboratório 1', nullable: true })
  descricao: string | null;
}

export class AdministradorResumoEmprestimoResponseDto {
  @ApiProperty({ example: 3 })
  id: number;

  @ApiProperty({ example: 'João Silva' })
  nome: string;
}

export class DevolvidoPorResponseDto {
  @ApiProperty({ example: 7 })
  id: number;

  @ApiProperty({ example: 'Maria Souza' })
  nome: string;

  @ApiProperty({ example: '20251038060031' })
  matricula?: string;

  @ApiPropertyOptional({ example: 'joao.silva', nullable: true })
  login?: string;

  @ApiProperty({
    example: 'SOLICITANTE',
    description: 'Tipo do solicitante ou perfil do administrador.',
  })
  tipo: string;
}

export class RepasseEmprestimoResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ type: PessoaEmprestimoResponseDto })
  origem: PessoaEmprestimoResponseDto;

  @ApiProperty({ type: PessoaEmprestimoResponseDto })
  destino: PessoaEmprestimoResponseDto;

  @ApiProperty({ example: '2026-01-01T10:00:00.000Z' })
  dataHora: Date;

  @ApiPropertyOptional({
    example: 'Repasse combinado em sala.',
    nullable: true,
  })
  observacoes: string | null;
}

export class EmprestimoResponseDto {
  @ApiProperty({ example: 10 })
  id: number;

  @ApiProperty({
    type: PessoaEmprestimoResponseDto,
    nullable: true,
  })
  solicitante: PessoaEmprestimoResponseDto | null;

  @ApiProperty({
    type: ChaveResumoEmprestimoResponseDto,
    nullable: true,
  })
  chave: ChaveResumoEmprestimoResponseDto | null;

  @ApiProperty({
    type: AdministradorResumoEmprestimoResponseDto,
    nullable: true,
  })
  administrador: AdministradorResumoEmprestimoResponseDto | null;

  @ApiProperty({
    type: PessoaEmprestimoResponseDto,
    nullable: true,
  })
  responsavelAtual: PessoaEmprestimoResponseDto | null;

  @ApiProperty({
    type: DevolvidoPorResponseDto,
    nullable: true,
  })
  devolvidoPor: DevolvidoPorResponseDto | null;

  @ApiPropertyOptional({
    type: () => [RepasseEmprestimoResponseDto],
    description: 'Presente apenas quando o empréstimo é consultado em detalhe.',
  })
  repasses?: RepasseEmprestimoResponseDto[];

  @ApiProperty({ example: '2026-01-01T10:00:00.000Z' })
  dataHoraEmprestimo: Date;

  @ApiPropertyOptional({
    type: String,
    format: 'date-time',
    example: '2026-01-02T10:00:00.000Z',
    nullable: true,
  })
  dataHoraDevolucao: Date | null;

  @ApiProperty({ enum: StatusEmprestimo, example: StatusEmprestimo.EMPRESTADA })
  status: StatusEmprestimo;

  @ApiPropertyOptional({
    example: 'Empréstimo para aula prática.',
    nullable: true,
  })
  observacoes: string | null;
}

export class ListaEmprestimosResponseDto {
  @ApiProperty({ type: () => [EmprestimoResponseDto] })
  data: EmprestimoResponseDto[];

  @ApiProperty({ type: PaginationMetaDto })
  meta: PaginationMetaDto;
}
