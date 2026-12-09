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
import { SolicitantesService } from './solicitantes.service';
import { CriarSolicitanteDto } from './dto/criar-solicitante.dto';
import { AtualizarSolicitanteDto } from './dto/atualizar-solicitante.dto';
import { ListarSolicitantesQueryDto } from './dto/listar-solicitantes.query.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import {
  PERFIS_ATENDIMENTO,
  PerfilAdministrador,
} from '../common/enums/perfil-administrador.enum';
import { ImportarSolicitantesDto } from './dto/importar-solicitantes.dto';
import {
  ListaSolicitantesResponseDto,
  PreviaImportacaoSolicitantesResponseDto,
  RelatorioImportacaoSolicitantesResponseDto,
  SolicitanteResponseDto,
} from './dto/respostas-solicitantes.dto';
import { ErroResponseDto } from '../common/dto/erro-response.dto';
import { LIMITE_BYTES_IMPORTACAO } from '../common/importacao/csv';
import type { ArquivoCsv } from '../common/importacao/csv';

@ApiTags('solicitantes')
@ApiBearerAuth()
@Controller('solicitantes')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SolicitantesController {
  constructor(private readonly solicitantesService: SolicitantesService) {}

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
    summary: 'Pré-visualizar importação de solicitantes por CSV',
    description:
      'Lê o CSV e devolve cada linha classificada como NOVO, DUPLICADO ou ERRO, sem gravar nada.',
  })
  @ApiOkResponse({ type: PreviaImportacaoSolicitantesResponseDto })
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
    return this.solicitantesService.previsualizar(arquivo);
  }

  @Post('importacao')
  @HttpCode(200)
  @Roles(PerfilAdministrador.ADMINISTRADOR, PerfilAdministrador.GESTOR)
  @ApiOperation({
    summary: 'Importar solicitantes',
    description:
      'Grava as linhas validadas pela prévia. Linhas com erro impedem a importação.',
  })
  @ApiOkResponse({ type: RelatorioImportacaoSolicitantesResponseDto })
  @ApiResponse({
    status: 400,
    description: 'Linhas inválidas.',
    type: ErroResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'Matrícula ou identificador já em uso.',
    type: ErroResponseDto,
  })
  importar(@Body() dto: ImportarSolicitantesDto) {
    return this.solicitantesService.importar(dto.linhas);
  }

  @Get()
  @Roles(...PERFIS_ATENDIMENTO)
  @ApiOperation({ summary: 'Listar solicitantes' })
  @ApiOkResponse({ type: ListaSolicitantesResponseDto })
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
  listar(@Query() query: ListarSolicitantesQueryDto) {
    return this.solicitantesService.listar(query);
  }

  @Get(':id')
  @Roles(...PERFIS_ATENDIMENTO)
  @ApiOperation({ summary: 'Consultar um solicitante' })
  @ApiParam({ name: 'id', example: 1 })
  @ApiOkResponse({ type: SolicitanteResponseDto })
  @ApiResponse({
    status: 404,
    description: 'Solicitante não encontrado ou inativo.',
    type: ErroResponseDto,
  })
  buscar(@Param('id', ParseIntPipe) id: number) {
    return this.solicitantesService.buscar(id);
  }

  @Post()
  @Roles(PerfilAdministrador.ADMINISTRADOR, PerfilAdministrador.GESTOR)
  @ApiOperation({ summary: 'Cadastrar solicitante' })
  @ApiCreatedResponse({ type: SolicitanteResponseDto })
  @ApiResponse({
    status: 409,
    description: 'Matrícula ou identificador já em uso.',
    type: ErroResponseDto,
  })
  criar(@Body() dto: CriarSolicitanteDto) {
    return this.solicitantesService.criar(dto);
  }

  @Patch(':id')
  @Roles(PerfilAdministrador.ADMINISTRADOR, PerfilAdministrador.GESTOR)
  @ApiOperation({ summary: 'Atualizar solicitante' })
  @ApiParam({ name: 'id', example: 1 })
  @ApiOkResponse({ type: SolicitanteResponseDto })
  @ApiResponse({
    status: 404,
    description: 'Solicitante não encontrado.',
    type: ErroResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'Matrícula ou identificador já em uso.',
    type: ErroResponseDto,
  })
  atualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AtualizarSolicitanteDto,
  ) {
    return this.solicitantesService.atualizar(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @Roles(PerfilAdministrador.ADMINISTRADOR, PerfilAdministrador.GESTOR)
  @ApiOperation({
    summary: 'Inativar solicitante',
    description: 'Soft delete: marca o solicitante como inativo.',
  })
  @ApiParam({ name: 'id', example: 1 })
  @ApiNoContentResponse()
  @ApiResponse({
    status: 404,
    description: 'Solicitante não encontrado.',
    type: ErroResponseDto,
  })
  inativar(@Param('id', ParseIntPipe) id: number) {
    return this.solicitantesService.inativar(id);
  }
}
