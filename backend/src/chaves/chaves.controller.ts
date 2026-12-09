import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { ChavesService } from './chaves.service';
import { CriarChaveDto } from './dto/criar-chave.dto';
import { AtualizarChaveDto } from './dto/atualizar-chave.dto';
import { ListarChavesQueryDto } from './dto/listar-chaves.query.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import {
  PERFIS_ATENDIMENTO,
  PerfilAdministrador,
} from '../common/enums/perfil-administrador.enum';
import { ImportarChavesDto } from './dto/importar-chaves.dto';
import {
  ChaveResponseDto,
  ListaChavesResponseDto,
  PreviaImportacaoChavesResponseDto,
  RelatorioImportacaoChavesResponseDto,
} from './dto/respostas-chaves.dto';
import { ErroResponseDto } from '../common/dto/erro-response.dto';
import { LIMITE_BYTES_IMPORTACAO } from '../common/importacao/csv';
import type { ArquivoCsv } from '../common/importacao/csv';

@ApiTags('chaves')
@ApiBearerAuth()
@Controller('chaves')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ChavesController {
  constructor(private readonly chavesService: ChavesService) {}

  @Post('importacao/previa')
  @HttpCode(200)
  @Roles(PerfilAdministrador.ADMINISTRADOR, PerfilAdministrador.GESTOR)
  @UseInterceptors(
    FileInterceptor('arquivo', {
      limits: { fileSize: LIMITE_BYTES_IMPORTACAO },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { arquivo: { type: 'string', format: 'binary' } },
      required: ['arquivo'],
    },
  })
  @ApiOperation({
    summary: 'Pré-visualizar importação de chaves por CSV',
    description:
      'Lê o CSV e devolve cada linha classificada como NOVO, DUPLICADO ou ERRO, sem gravar nada.',
  })
  @ApiOkResponse({ type: PreviaImportacaoChavesResponseDto })
  @ApiResponse({
    status: 400,
    description: 'Arquivo ausente ou CSV inválido.',
    type: ErroResponseDto,
  })
  @ApiResponse({
    status: 413,
    description: 'Arquivo acima do limite permitido.',
    type: ErroResponseDto,
  })
  previsualizar(@UploadedFile() arquivo?: ArquivoCsv) {
    return this.chavesService.previsualizar(arquivo);
  }

  @Post('importacao')
  @HttpCode(200)
  @Roles(PerfilAdministrador.ADMINISTRADOR, PerfilAdministrador.GESTOR)
  @ApiOperation({
    summary: 'Importar chaves',
    description:
      'Grava as linhas validadas pela prévia. Linhas com erro impedem a importação.',
  })
  @ApiOkResponse({ type: RelatorioImportacaoChavesResponseDto })
  @ApiResponse({
    status: 400,
    description: 'Linhas inválidas.',
    type: ErroResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'Código de chave já cadastrado.',
    type: ErroResponseDto,
  })
  importar(@Body() dto: ImportarChavesDto) {
    return this.chavesService.importar(dto.linhas);
  }

  @Get()
  @Roles(...PERFIS_ATENDIMENTO)
  @ApiOperation({
    summary: 'Listar chaves',
    description:
      'Listagem paginada. Resultados sem busca livre são cacheados por até 30 segundos.',
  })
  @ApiOkResponse({ type: ListaChavesResponseDto })
  @ApiResponse({
    status: 401,
    description: 'Token ausente, inválido ou expirado.',
    type: ErroResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'Perfil sem permissão.',
    type: ErroResponseDto,
  })
  listar(@Query() query: ListarChavesQueryDto) {
    return this.chavesService.listar(query);
  }

  @Get(':id')
  @Roles(...PERFIS_ATENDIMENTO)
  @ApiOperation({
    summary: 'Consultar uma chave',
    description: 'Resultado cacheado por até 30 segundos.',
  })
  @ApiParam({ name: 'id', example: 1 })
  @ApiOkResponse({ type: ChaveResponseDto })
  @ApiResponse({
    status: 404,
    description: 'Chave não encontrada ou inativa.',
    type: ErroResponseDto,
  })
  buscar(@Param('id', ParseIntPipe) id: number) {
    return this.chavesService.buscar(id);
  }

  @Post()
  @Roles(PerfilAdministrador.ADMINISTRADOR, PerfilAdministrador.GESTOR)
  @ApiOperation({ summary: 'Cadastrar chave' })
  @ApiCreatedResponse({ type: ChaveResponseDto })
  @ApiResponse({
    status: 409,
    description: 'Código de chave já cadastrado.',
    type: ErroResponseDto,
  })
  criar(@Body() dto: CriarChaveDto) {
    return this.chavesService.criar(dto);
  }

  @Patch(':id')
  @Roles(PerfilAdministrador.ADMINISTRADOR, PerfilAdministrador.GESTOR)
  @ApiOperation({ summary: 'Atualizar chave' })
  @ApiParam({ name: 'id', example: 1 })
  @ApiOkResponse({ type: ChaveResponseDto })
  @ApiResponse({
    status: 404,
    description: 'Chave não encontrada.',
    type: ErroResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'Código duplicado ou chave com empréstimo ativo.',
    type: ErroResponseDto,
  })
  atualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AtualizarChaveDto,
  ) {
    return this.chavesService.atualizar(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @Roles(PerfilAdministrador.ADMINISTRADOR, PerfilAdministrador.GESTOR)
  @ApiOperation({
    summary: 'Inativar chave',
    description: 'Soft delete: marca a chave como inativa.',
  })
  @ApiParam({ name: 'id', example: 1 })
  @ApiNoContentResponse()
  @ApiResponse({
    status: 404,
    description: 'Chave não encontrada.',
    type: ErroResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'Chave com empréstimo ativo.',
    type: ErroResponseDto,
  })
  inativar(@Param('id', ParseIntPipe) id: number) {
    return this.chavesService.inativar(id);
  }
}
