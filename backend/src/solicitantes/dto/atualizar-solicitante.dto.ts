import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { TipoSolicitante } from '../../common/enums/tipo-solicitante.enum';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class AtualizarSolicitanteDto {
  @ApiPropertyOptional({ example: 'Maria Souza', maxLength: 120 })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @Transform(trim)
  @MaxLength(120)
  nome?: string;

  @ApiPropertyOptional({
    enum: TipoSolicitante,
    example: TipoSolicitante.ALUNO,
  })
  @IsOptional()
  @IsEnum(TipoSolicitante)
  tipo?: TipoSolicitante;

  @ApiPropertyOptional({ example: '20251038060031', maxLength: 30 })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @Transform(trim)
  @MaxLength(30)
  matricula?: string;

  @ApiPropertyOptional({
    example: 'maria@escolar.ifrn.edu.br',
    maxLength: 120,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @Transform(trim)
  @MaxLength(120)
  contato?: string | null;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  ativo?: boolean;
}
