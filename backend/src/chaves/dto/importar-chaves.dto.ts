import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayNotEmpty,
  IsArray,
  IsInt,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class LinhaImportacaoChaveDto {
  @ApiProperty({ example: 2, description: 'Número da linha no CSV.' })
  @IsInt()
  @IsPositive()
  linha: number;

  @ApiPropertyOptional({ example: 'LAB-01', maxLength: 120 })
  @IsOptional()
  @IsString()
  @Transform(trim)
  @MaxLength(120)
  codigo?: string;

  @ApiPropertyOptional({ example: 'Chave do laboratório 1', maxLength: 120 })
  @IsOptional()
  @IsString()
  @Transform(trim)
  @MaxLength(120)
  descricao?: string;

  @ApiPropertyOptional({ example: 'Bloco A', maxLength: 120 })
  @IsOptional()
  @IsString()
  @Transform(trim)
  @MaxLength(120)
  localizacao?: string;
}

export class ImportarChavesDto {
  @ApiProperty({
    type: () => [LinhaImportacaoChaveDto],
    description: 'Linhas validadas pela prévia (máximo de 5000).',
  })
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(5000)
  @ValidateNested({ each: true })
  @Type(() => LinhaImportacaoChaveDto)
  linhas: LinhaImportacaoChaveDto[];
}
