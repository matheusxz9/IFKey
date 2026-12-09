import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { ConfigService } from '@nestjs/config';
import { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const configService = app.get(ConfigService);

  app.setGlobalPrefix('api');
  const corsOrigin =
    configService.get<string>('CORS_ORIGIN') || 'http://localhost:5173';
  app.enableCors({
    origin: corsOrigin.split(','),
    credentials: true,
  });
  const config = new DocumentBuilder()
    .setTitle('IFKey API')
    .setDescription(
      'API para gerenciamento de empréstimos de chaves do IFRN. ' +
        'Autentique-se em POST /auth/suap (ou /auth/demo) e use o accessToken como Bearer.',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('auth', 'Autenticação e sessão')
    .addTag('chaves', 'Cadastro e consulta de chaves')
    .addTag('solicitantes', 'Cadastro e consulta de solicitantes')
    .addTag('emprestimos', 'Empréstimos, devoluções e repasses')
    .addTag('administradores', 'Gestão de administradores e gestores')
    .addTag('health', 'Disponibilidade da API')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document, {
    jsonDocumentUrl: 'docs-json',
    customSiteTitle: 'IFKey API — Documentação',
    swaggerOptions: {
      persistAuthorization: true,
      displayRequestDuration: true,
      filter: true,
    },
  });
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useBodyParser('json', { limit: '2mb' });

  await app.listen(configService.get<number>('PORT') ?? 3000);
}
void bootstrap();
