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
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AdministradoresService } from './administradores.service';
import { CriarAdministradorDto } from './dto/criar-administrador.dto';
import { AtualizarAdministradorDto } from './dto/atualizar-administrador.dto';
import { ConverterSolicitanteDto } from './dto/converter-solicitante.dto';
import { ListarAdministradoresQueryDto } from './dto/listar-administradores.query.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { DemoReadOnlyGuard } from '../auth/demo-readonly.guard';
import { Roles } from '../auth/roles.decorator';
import { PerfilAdministrador } from '../common/enums/perfil-administrador.enum';
import {
  AdministradorResponseDto,
  ListaAdministradoresResponseDto,
} from './dto/respostas-administradores.dto';
import { SolicitanteResponseDto } from '../solicitantes/dto/respostas-solicitantes.dto';
import { ErroResponseDto } from '../common/dto/erro-response.dto';

@ApiTags('administradores')
@ApiBearerAuth()
@Controller('administradores')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdministradoresController {
  constructor(
    private readonly administradoresService: AdministradoresService,
  ) {}

  @Get()
  @Roles(PerfilAdministrador.ADMINISTRADOR, PerfilAdministrador.GESTOR)
  @ApiOperation({
    summary: 'Listar administradores',
    description:
      'Resposta no formato legado: { data, total, page, limit, totalPages }.',
  })
  @ApiOkResponse({ type: ListaAdministradoresResponseDto })
  listar(@Query() query: ListarAdministradoresQueryDto) {
    return this.administradoresService.listar(query);
  }

  @Get(':id')
  @Roles(PerfilAdministrador.ADMINISTRADOR, PerfilAdministrador.GESTOR)
  @ApiOperation({ summary: 'Consultar um administrador' })
  @ApiParam({ name: 'id', example: 1 })
  @ApiOkResponse({ type: AdministradorResponseDto })
  @ApiResponse({
    status: 404,
    description: 'Administrador não encontrado.',
    type: ErroResponseDto,
  })
  buscar(@Param('id', ParseIntPipe) id: number) {
    return this.administradoresService.buscar(id);
  }

  @Post()
  @UseGuards(DemoReadOnlyGuard)
  @Roles(PerfilAdministrador.ADMINISTRADOR)
  @ApiOperation({ summary: 'Cadastrar administrador' })
  @ApiCreatedResponse({ type: AdministradorResponseDto })
  @ApiResponse({
    status: 409,
    description: 'Login duplicado ou identificador já em uso.',
    type: ErroResponseDto,
  })
  criar(@Body() dto: CriarAdministradorDto) {
    return this.administradoresService.criar(dto);
  }

  @Post(':id/converter-solicitante')
  @UseGuards(DemoReadOnlyGuard)
  @Roles(PerfilAdministrador.ADMINISTRADOR)
  @ApiOperation({
    summary: 'Converter administrador em solicitante',
    description:
      'Cria o solicitante e inativa o administrador na mesma transação.',
  })
  @ApiParam({ name: 'id', example: 1 })
  @ApiCreatedResponse({ type: SolicitanteResponseDto })
  @ApiResponse({
    status: 404,
    description: 'Administrador não encontrado.',
    type: ErroResponseDto,
  })
  @ApiResponse({
    status: 409,
    description:
      'Matrícula/identificador duplicado ou tentativa de remover o último administrador.',
    type: ErroResponseDto,
  })
  converterEmSolicitante(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ConverterSolicitanteDto,
  ) {
    return this.administradoresService.converterEmSolicitante(id, dto);
  }

  @Patch(':id')
  @UseGuards(DemoReadOnlyGuard)
  @Roles(PerfilAdministrador.ADMINISTRADOR)
  @ApiOperation({ summary: 'Atualizar administrador' })
  @ApiParam({ name: 'id', example: 1 })
  @ApiOkResponse({ type: AdministradorResponseDto })
  @ApiResponse({
    status: 404,
    description: 'Administrador não encontrado.',
    type: ErroResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'Tentativa de remover o último administrador.',
    type: ErroResponseDto,
  })
  atualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AtualizarAdministradorDto,
  ) {
    return this.administradoresService.atualizar(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @UseGuards(DemoReadOnlyGuard)
  @Roles(PerfilAdministrador.ADMINISTRADOR)
  @ApiOperation({
    summary: 'Inativar administrador',
    description: 'Soft delete: marca o administrador como inativo.',
  })
  @ApiParam({ name: 'id', example: 1 })
  @ApiNoContentResponse()
  @ApiResponse({
    status: 404,
    description: 'Administrador não encontrado.',
    type: ErroResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'Tentativa de remover o último administrador.',
    type: ErroResponseDto,
  })
  inativar(@Param('id', ParseIntPipe) id: number) {
    return this.administradoresService.inativar(id);
  }
}
