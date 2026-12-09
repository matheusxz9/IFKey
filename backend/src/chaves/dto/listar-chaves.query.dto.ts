import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { transformarBooleano } from '../../common/dto/transformacoes';
import { StatusChave } from '../../common/enums/status-chave.enum';

export class ListarChavesQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: StatusChave, example: StatusChave.DISPONIVEL })
  @IsOptional()
  @IsEnum(StatusChave)
  status?: StatusChave;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @Transform(transformarBooleano)
  @IsBoolean()
  ativo?: boolean;

  @ApiPropertyOptional({
    description: 'Busca livre por código, descrição ou localização.',
    example: 'lab',
  })
  @IsOptional()
  @IsString()
  busca?: string;
}
