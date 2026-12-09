import { Transform } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { transformarTrim } from '../../common/dto/transformacoes';

export class CriarEmprestimoDto {
  @ApiProperty({
    example: 7,
    description:
      'Obrigatório para ADMINISTRADOR/GESTOR. Para SOLICITANTE é ignorado e vale o próprio usuário.',
  })
  @IsInt()
  @IsPositive()
  solicitanteId: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  @IsPositive()
  chaveId: number;

  @ApiPropertyOptional({
    example: 'Empréstimo para aula prática.',
    maxLength: 255,
  })
  @IsOptional()
  @Transform(transformarTrim)
  @IsString()
  @MaxLength(255)
  observacoes?: string;
}
