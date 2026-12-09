// Setup dos testes e2e: mocka apenas os módulos ESM-only problemáticos.
// Para o @nestjs/jwt fornecemos uma implementação real sobre o `jsonwebtoken`
// (CJS), porque o AppModule precisa de um JwtModule/JwtService funcional
// (diferente dos testes unitários, que não montam o grafo de módulos).

/* eslint-disable @typescript-eslint/no-require-imports, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return */

jest.mock('@nestjs/mapped-types', () => ({
  PartialType: jest.fn((classRef) => classRef),
  PickType: jest.fn((classRef) => classRef),
  OmitType: jest.fn((classRef) => classRef),
  IntersectionType: jest.fn((...classRefs) => classRefs[0]),
}));

jest.mock('@nestjs/swagger', () => ({
  ApiTags: jest.fn(() => (target) => target),
  ApiProperty: jest.fn(() => () => {}),
  ApiPropertyOptional: jest.fn(() => () => {}),
  ApiResponse: jest.fn(() => () => undefined),
  ApiOkResponse: jest.fn(() => () => undefined),
  ApiCreatedResponse: jest.fn(() => () => undefined),
  ApiNoContentResponse: jest.fn(() => () => undefined),
  ApiBearerAuth: jest.fn(() => () => undefined),
  ApiOperation: jest.fn(() => () => undefined),
  ApiParam: jest.fn(() => () => undefined),
  ApiQuery: jest.fn(() => () => undefined),
  ApiBody: jest.fn(() => () => undefined),
  ApiConsumes: jest.fn(() => () => undefined),
  ApiProduces: jest.fn(() => () => undefined),
  ApiHeader: jest.fn(() => () => undefined),
  ApiHeaders: jest.fn(() => () => undefined),
  ApiExtraModels: jest.fn(() => () => undefined),
  ApiExcludeEndpoint: jest.fn(() => () => undefined),
  ApiExcludeController: jest.fn(() => () => undefined),
  ApiDeprecated: jest.fn(() => () => undefined),
  ApiSecurity: jest.fn(() => () => undefined),
  ApiOAuth2: jest.fn(() => () => undefined),
  ApiExtension: jest.fn(() => () => undefined),
  ApiSchema: jest.fn(() => () => undefined),
  PartialType: jest.fn((classRef) => classRef),
}));

jest.mock('@nestjs/jwt', () => {
  const jwt = require('jsonwebtoken');
  const segredo = process.env.JWT_SECRET || 'dev-secret-para-teste';

  class JwtService {
    sign(payload, options) {
      return jwt.sign(payload, segredo, options);
    }

    signAsync(payload, options) {
      return Promise.resolve(this.sign(payload, options));
    }

    verify(token, options) {
      return jwt.verify(token, segredo, options);
    }
  }

  class JwtModule {
    static register() {
      return {
        module: JwtModule,
        providers: [{ provide: JwtService, useClass: JwtService }],
        exports: [JwtService],
      };
    }

    static registerAsync() {
      return JwtModule.register();
    }
  }

  return { JwtService, JwtModule };
});
