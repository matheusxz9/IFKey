// Jest setup file to mock ESM-only modules that can't be loaded in CommonJS test environment

jest.mock('@nestjs/mapped-types', () => ({
  PartialType: jest.fn((classRef) => classRef),
  PickType: jest.fn((classRef, keys) => classRef),
  OmitType: jest.fn((classRef, keys) => classRef),
  IntersectionType: jest.fn((...classRefs) => classRefs[0]),
}));

jest.mock('@nestjs/swagger', () => ({
  ApiTags: jest.fn(() => (target) => target),
  ApiProperty: jest.fn(() => (target, key) => {}),
  ApiPropertyOptional: jest.fn(() => (target, key) => {}),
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

jest.mock('@nestjs/jwt', () => ({
  JwtService: jest.fn().mockImplementation(() => ({
    signAsync: jest.fn().mockResolvedValue('mock-token'),
    verify: jest.fn().mockReturnValue({ sub: 1, login: 'test', perfil: 'ADMINISTRADOR' }),
  })),
  JwtModule: {
    registerAsync: jest.fn(),
    register: jest.fn(),
  },
}));
