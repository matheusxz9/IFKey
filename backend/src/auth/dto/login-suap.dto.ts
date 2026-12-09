import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginSuapDto {
  @ApiProperty({
    description: 'Código de autorização retornado pelo SUAP OAuth2.',
    example: 'abc123',
    maxLength: 512,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(512)
  code: string;
}
