import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { transformarTrim } from '../../common/dto/transformacoes';

export class CriarChaveDto {
  @ApiProperty({ example: 'LAB-01', maxLength: 20 })
  @Transform(transformarTrim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  codigo: string;

  @ApiProperty({ example: 'Chave do laboratório 1', maxLength: 120 })
  @Transform(transformarTrim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  descricao: string;

  @ApiProperty({ example: 'Bloco A', maxLength: 120 })
  @Transform(transformarTrim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  localizacao: string;
}
