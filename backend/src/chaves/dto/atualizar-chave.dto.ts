import { PartialType } from '@nestjs/swagger';
import { IsBoolean, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { CriarChaveDto } from './criar-chave.dto';

export class AtualizarChaveDto extends PartialType(CriarChaveDto) {
  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  ativo?: boolean;
}
