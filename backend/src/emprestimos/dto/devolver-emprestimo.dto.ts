import { Transform } from 'class-transformer';
import { IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { transformarTrim } from '../../common/dto/transformacoes';

export class DevolverEmprestimoDto {
  @ApiPropertyOptional({
    example: 'Chave devolvida em bom estado.',
    maxLength: 255,
  })
  @IsOptional()
  @Transform(transformarTrim)
  @IsString()
  @MaxLength(255)
  observacoes?: string;
}
