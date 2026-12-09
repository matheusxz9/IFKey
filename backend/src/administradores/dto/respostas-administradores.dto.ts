import { ApiProperty } from '@nestjs/swagger';
import { PerfilAdministrador } from '../../common/enums/perfil-administrador.enum';

export class AdministradorResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'João Silva' })
  nome: string;

  @ApiProperty({ example: 'joao.silva' })
  login: string;

  @ApiProperty({ enum: PerfilAdministrador, example: 'ADMINISTRADOR' })
  perfil: PerfilAdministrador;

  @ApiProperty({ example: true })
  ativo: boolean;
}

export class ListaAdministradoresResponseDto {
  @ApiProperty({ type: () => [AdministradorResponseDto] })
  data: AdministradorResponseDto[];

  @ApiProperty({ example: 12 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;

  @ApiProperty({ example: 2 })
  totalPages: number;
}
