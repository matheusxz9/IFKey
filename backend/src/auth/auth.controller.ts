import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import type { UsuarioAutenticado } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { CurrentUser } from './current-user.decorator';
import { LoginDemoDto } from './dto/login-demo.dto';
import { LoginSuapDto } from './dto/login-suap.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import {
  TokensAutenticacaoResponseDto,
  UsuarioAutenticadoResponseDto,
} from './dto/respostas-auth.dto';
import {
  ErroResponseDto,
  MensagemResponseDto,
} from '../common/dto/erro-response.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('suap')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Autenticar com o SUAP',
    description:
      'Troca o código de autorização do SUAP por um JWT de acesso e um refresh token.',
  })
  @ApiOkResponse({ type: TokensAutenticacaoResponseDto })
  @ApiResponse({
    status: 403,
    description: 'Usuário do SUAP sem cadastro ativo no IFKey.',
    type: ErroResponseDto,
  })
  @ApiResponse({
    status: 502,
    description: 'Falha na comunicação com o SUAP.',
    type: ErroResponseDto,
  })
  login(@Body() dto: LoginSuapDto) {
    return this.authService.loginSuap(dto.code);
  }

  @Post('demo')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Autenticar com usuário de demonstração',
    description:
      'Disponível apenas quando DEMO_LOGIN_ENABLED está habilitado no servidor.',
  })
  @ApiOkResponse({ type: TokensAutenticacaoResponseDto })
  @ApiResponse({
    status: 403,
    description: 'Credenciais de demonstração inválidas.',
    type: ErroResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Login de demonstração desabilitado.',
    type: ErroResponseDto,
  })
  loginDemo(@Body() dto: LoginDemoDto) {
    return this.authService.loginDemo(dto.login, dto.senha);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Renovar tokens',
    description:
      'Rotaciona o refresh token. Reutilização fora da janela de graça revoga a família de tokens.',
  })
  @ApiOkResponse({ type: TokensAutenticacaoResponseDto })
  @ApiResponse({
    status: 403,
    description: 'Refresh token inválido, expirado ou reutilizado.',
    type: ErroResponseDto,
  })
  async refresh(@Body() dto: RefreshTokenDto) {
    return this.authService.refreshTokens(dto.refreshToken);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Encerrar sessão' })
  @ApiOkResponse({ type: MensagemResponseDto })
  async logout(@Body() dto: RefreshTokenDto) {
    await this.authService.revokeRefreshToken(dto.refreshToken);
    return { message: 'Logout realizado com sucesso.' };
  }

  @Get('me')
  @SkipThrottle()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Consultar o usuário autenticado' })
  @ApiOkResponse({ type: UsuarioAutenticadoResponseDto })
  @ApiResponse({
    status: 401,
    description: 'Token ausente, inválido ou expirado.',
    type: ErroResponseDto,
  })
  me(@CurrentUser() user: UsuarioAutenticado) {
    return user;
  }
}
