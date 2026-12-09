import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PerfilAdministrador } from '../../common/enums/perfil-administrador.enum';

export class UsuarioTokensResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'João Silva' })
  nome: string;

  @ApiProperty({ enum: ['admin', 'solicitante'], example: 'admin' })
  tipo: 'admin' | 'solicitante';

  @ApiPropertyOptional({ example: 'joao.silva', nullable: true })
  login?: string;

  @ApiPropertyOptional({ example: '20251038060031', nullable: true })
  matricula?: string;

  @ApiProperty({ enum: PerfilAdministrador, example: 'GESTOR' })
  perfil: PerfilAdministrador;
}

export class TokensAutenticacaoResponseDto {
  @ApiProperty({
    description: 'JWT de acesso, válido por 15 minutos.',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  accessToken: string;

  @ApiProperty({
    description: 'Token opaco para renovação, válido por 7 dias.',
    example: 'Xr3...',
  })
  refreshToken: string;

  @ApiProperty({ type: UsuarioTokensResponseDto })
  user: UsuarioTokensResponseDto;
}

export class UsuarioAutenticadoResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'João Silva' })
  nome: string;

  @ApiPropertyOptional({ example: 'joao.silva', nullable: true })
  login?: string;

  @ApiPropertyOptional({ example: '20251038060031', nullable: true })
  matricula?: string;

  @ApiProperty({ enum: PerfilAdministrador, example: 'GESTOR' })
  perfil: PerfilAdministrador;

  @ApiProperty({ enum: ['admin', 'solicitante'], example: 'admin' })
  tipo: 'admin' | 'solicitante';
}
