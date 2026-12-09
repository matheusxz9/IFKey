import { ApiProperty } from '@nestjs/swagger';

export class ErroResponseDto {
  @ApiProperty({ example: 404 })
  statusCode: number;

  @ApiProperty({ example: 'Not Found' })
  error: string;

  @ApiProperty({
    example: 'Chave não encontrada.',
    description:
      'Mensagem de erro. Em falhas de validação pode ser uma lista de mensagens.',
    oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }],
  })
  message: string | string[];

  @ApiProperty({ example: 'NAO_ENCONTRADO' })
  code: string;
}

export class MensagemResponseDto {
  @ApiProperty({ example: 'Logout realizado com sucesso.' })
  message: string;
}
