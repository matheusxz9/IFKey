import {
  Body,
  Controller,
  Get,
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
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { EmprestimosService } from './emprestimos.service';
import { CriarEmprestimoDto } from './dto/criar-emprestimo.dto';
import { DevolverEmprestimoDto } from './dto/devolver-emprestimo.dto';
import { ListarEmprestimosQueryDto } from './dto/listar-emprestimos.query.dto';
import { HistoricoEmprestimosQueryDto } from './dto/historico-emprestimos.query.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CurrentUser } from '../auth/current-user.decorator';
import type { UsuarioAutenticado } from '../auth/auth.service';
import {
  PERFIS_ATENDIMENTO,
  PerfilAdministrador,
} from '../common/enums/perfil-administrador.enum';
import { RepassarEmprestimoDto } from './dto/repassar-emprestimo.dto';
import {
  EmprestimoResponseDto,
  ListaEmprestimosResponseDto,
} from './dto/respostas-emprestimos.dto';
import { ErroResponseDto } from '../common/dto/erro-response.dto';

@ApiTags('emprestimos')
@ApiBearerAuth()
@Controller('emprestimos')
@UseGuards(JwtAuthGuard, RolesGuard)
export class EmprestimosController {
  constructor(private readonly emprestimosService: EmprestimosService) {}

  @Post(':id/repasses')
  @Roles(PerfilAdministrador.SOLICITANTE)
  @ApiOperation({
    summary: 'Repassar empréstimo',
    description:
      'Somente o responsável atual pode repassar o empréstimo para outro solicitante ativo.',
  })
  @ApiParam({ name: 'id', example: 10 })
  @ApiCreatedResponse({ type: EmprestimoResponseDto })
  @ApiResponse({
    status: 400,
    description: 'Destinatário igual ao responsável atual.',
    type: ErroResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'Usuário não é o responsável atual.',
    type: ErroResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Empréstimo ou destinatário não encontrado.',
    type: ErroResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'Empréstimo já devolvido ou destinatário inativo.',
    type: ErroResponseDto,
  })
  repassar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: RepassarEmprestimoDto,
    @CurrentUser() user: { id: number; perfil: string },
  ) {
    return this.emprestimosService.repassar(id, dto, user);
  }

  @Post()
  @Roles(...PERFIS_ATENDIMENTO)
  @ApiOperation({
    summary: 'Registrar empréstimo',
    description:
      'Solicitantes emprestam para si; administradores e gestores informam solicitanteId. Atualiza chave.status na mesma transação.',
  })
  @ApiCreatedResponse({ type: EmprestimoResponseDto })
  @ApiResponse({
    status: 404,
    description: 'Solicitante ou chave não encontrado.',
    type: ErroResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'Chave indisponível ou solicitante inativo.',
    type: ErroResponseDto,
  })
  criar(
    @Body() dto: CriarEmprestimoDto,
    @CurrentUser() user: UsuarioAutenticado,
  ) {
    return this.emprestimosService.criar(dto, user.id, user.perfil);
  }

  @Patch(':id/devolucao')
  @Roles(...PERFIS_ATENDIMENTO)
  @ApiOperation({
    summary: 'Registrar devolução',
    description:
      'Solicitante só devolve o próprio empréstimo. Atualiza chave.status na mesma transação.',
  })
  @ApiParam({ name: 'id', example: 10 })
  @ApiOkResponse({ type: EmprestimoResponseDto })
  @ApiResponse({
    status: 403,
    description: 'Solicitante não é o responsável atual.',
    type: ErroResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Empréstimo não encontrado.',
    type: ErroResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'Empréstimo já devolvido.',
    type: ErroResponseDto,
  })
  devolver(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: DevolverEmprestimoDto,
    @CurrentUser() user: UsuarioAutenticado,
  ) {
    return this.emprestimosService.devolver(id, dto, user);
  }

  @Get()
  @Roles(...PERFIS_ATENDIMENTO)
  @ApiOperation({
    summary: 'Listar empréstimos',
    description:
      'Solicitantes veem apenas empréstimos em que participam. Aceita filtros por status, solicitante e chave.',
  })
  @ApiOkResponse({ type: ListaEmprestimosResponseDto })
  listar(
    @Query() query: ListarEmprestimosQueryDto,
    @CurrentUser() user: UsuarioAutenticado,
  ) {
    return this.emprestimosService.listar(query, user);
  }

  @Get('historico')
  @Roles(...PERFIS_ATENDIMENTO)
  @ApiOperation({
    summary: 'Consultar histórico de empréstimos',
    description:
      'Ordena empréstimos ativos primeiro e filtra por período, solicitante e chave. Solicitantes veem apenas os próprios.',
  })
  @ApiOkResponse({ type: ListaEmprestimosResponseDto })
  historico(
    @Query() query: HistoricoEmprestimosQueryDto,
    @CurrentUser() user: UsuarioAutenticado,
  ) {
    return this.emprestimosService.historico(query, user);
  }

  @Get(':id')
  @Roles(...PERFIS_ATENDIMENTO)
  @ApiOperation({
    summary: 'Consultar um empréstimo',
    description: 'Inclui a lista de repasses quando houver.',
  })
  @ApiParam({ name: 'id', example: 10 })
  @ApiOkResponse({ type: EmprestimoResponseDto })
  @ApiResponse({
    status: 403,
    description: 'Solicitante não participa do empréstimo.',
    type: ErroResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Empréstimo não encontrado.',
    type: ErroResponseDto,
  })
  buscar(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: UsuarioAutenticado,
  ) {
    return this.emprestimosService.buscar(id, user);
  }
}
