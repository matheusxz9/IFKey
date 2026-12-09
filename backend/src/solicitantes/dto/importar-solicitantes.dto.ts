import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayNotEmpty,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  IsPositive,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class LinhaImportacaoSolicitanteDto {
  @ApiProperty({ example: 2, description: 'Número da linha no CSV.' })
  @IsInt()
  @IsPositive()
  linha: number;

  @ApiPropertyOptional({ example: 'Maria Souza', maxLength: 120 })
  @IsOptional()
  @IsString()
  @Transform(trim)
  @MaxLength(120)
  nome?: string;

  @ApiPropertyOptional({
    example: 'ALUNO',
    description: 'ALUNO, PROFESSOR ou SERVIDOR.',
  })
  @IsOptional()
  @IsString()
  @Transform(trim)
  tipo?: string;

  @ApiPropertyOptional({ example: '20251038060031', maxLength: 30 })
  @IsOptional()
  @IsString()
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
}

export class ImportarSolicitantesDto {
  @ApiProperty({
    type: () => [LinhaImportacaoSolicitanteDto],
    description: 'Linhas validadas pela prévia (máximo de 5000).',
  })
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(5000)
  @ValidateNested({ each: true })
  @Type(() => LinhaImportacaoSolicitanteDto)
  linhas: LinhaImportacaoSolicitanteDto[];
}
