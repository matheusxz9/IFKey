import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsPositive } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { StatusEmprestimo } from '../../common/enums/status-emprestimo.enum';

export class ListarEmprestimosQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    enum: StatusEmprestimo,
    example: StatusEmprestimo.EMPRESTADA,
  })
  @IsOptional()
  @IsEnum(StatusEmprestimo)
  status?: StatusEmprestimo;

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
