import { Transform } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TipoSolicitante } from '../../common/enums/tipo-solicitante.enum';
import { transformarTrim } from '../../common/dto/transformacoes';

export class CriarSolicitanteDto {
  @ApiProperty({ example: 'Maria Souza', maxLength: 120 })
  @Transform(transformarTrim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  nome: string;

  @ApiProperty({ enum: TipoSolicitante, example: TipoSolicitante.ALUNO })
  @IsEnum(TipoSolicitante)
  tipo: TipoSolicitante;

  @ApiProperty({ example: '20251038060031', maxLength: 30 })
  @Transform(transformarTrim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  matricula: string;

  @ApiProperty({ example: 'maria@escolar.ifrn.edu.br', maxLength: 120 })
  @Transform(transformarTrim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  contato: string;
}
