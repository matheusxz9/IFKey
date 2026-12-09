import { Transform } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class RepassarEmprestimoDto {
  @ApiProperty({ example: 8 })
  @IsInt()
  @IsPositive()
  solicitanteId: number;

  @ApiPropertyOptional({
    example: 'Repasse combinado em sala.',
    maxLength: 255,
  })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(255)
  observacoes?: string;
}
