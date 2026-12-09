import { Type } from 'class-transformer';
import { IsDateString, IsInt, IsOptional, IsPositive } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

export class HistoricoEmprestimosQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    example: '2026-01-01',
    description: 'Data inicial (AAAA-MM-DD) ou data/hora ISO 8601.',
  })
  @IsOptional()
  @IsDateString()
  de?: string;

  @ApiPropertyOptional({
    example: '2026-01-31',
    description: 'Data final (AAAA-MM-DD) ou data/hora ISO 8601.',
  })
  @IsOptional()
  @IsDateString()
  ate?: string;

  @ApiPropertyOptional({ example: 7 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  solicitanteId?: number;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  chaveId?: number;
}
