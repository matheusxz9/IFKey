import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { transformarBooleano } from '../../common/dto/transformacoes';
import { TipoSolicitante } from '../../common/enums/tipo-solicitante.enum';

export class ListarSolicitantesQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ example: 'Maria' })
  @IsOptional()
  @IsString()
  nome?: string;

  @ApiPropertyOptional({ example: '20251038060031' })
  @IsOptional()
  @IsString()
  matricula?: string;

  @ApiPropertyOptional({
    enum: TipoSolicitante,
    example: TipoSolicitante.ALUNO,
  })
  @IsOptional()
  @IsEnum(TipoSolicitante)
  tipo?: TipoSolicitante;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @Transform(transformarBooleano)
  @IsBoolean()
  ativo?: boolean;
}
