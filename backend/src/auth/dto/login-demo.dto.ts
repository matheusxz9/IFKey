import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDemoDto {
  @ApiProperty({
    enum: ['demo.admin', 'demo.gestor', 'demo.solicitante'],
    example: 'demo.admin',
    maxLength: 80,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  login: string;

  @ApiProperty({ example: 'senha-demo', maxLength: 128 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  senha: string;
}
