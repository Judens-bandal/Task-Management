import 'dotenv/config';
import { BadRequestException, Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppConfig, fetchConfig } from './common/config/configuration';
import { TransformInterceptor } from './common/transform.interceptor';
import { AppModule } from './app.module';

const logger = new Logger('Bootstrap');

async function bootstrap() {
  await fetchConfig();

  // loaded here so env vars exist when ConfigModule.forRoot() runs
  const { AppModule } = await import('./app.module.js');

  const app = await NestFactory.create(AppModule);

  const corsOrigins = AppConfig('CORS_ORIGINS')
    ? String(AppConfig('CORS_ORIGINS'))
        .split(',')
        .map((o) => o.trim())
        .filter(Boolean)
    : ['https://tasks-tracker-kappa.vercel.app', 'http://localhost:3000'];

  app.enableCors({
    origin: corsOrigins,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'ngrok-skip-browser-warning',
    ],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
      exceptionFactory: (errors) =>
        new BadRequestException({
          error: 'Bad Request',
          message: errors.flatMap((e) => Object.values(e.constraints || {})),
          statusCode: 400,
        }),
    }),
  );

  app.useGlobalInterceptors(new TransformInterceptor());

  const config = new DocumentBuilder()
    .addBearerAuth()
    .setTitle(String(AppConfig('SWAGGER_TITLE') ?? 'Lorem API'))
    .setDescription(String(AppConfig('SWAGGER_DESCRIPTION') ?? 'API docs'))
    .setVersion(String(AppConfig('SWAGGER_VERSION') ?? '1.0'))
    .build();

  const document = SwaggerModule.createDocument(app, config, {
    ignoreGlobalPrefix: false,
    deepScanRoutes: true,
    autoTagControllers: true,
    operationIdFactory: (controllerKey: string, methodKey: string) =>
      `${controllerKey}_${methodKey}`,
  });

  SwaggerModule.setup('api', app, document, {
    jsonDocumentUrl: 'api-json',
    yamlDocumentUrl: 'api-yaml',
    swaggerOptions: {
      persistAuthorization: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
    },
  });

  const port = Number(AppConfig('SERVER_PORT') ?? process.env.PORT ?? 5000);
  await app.listen(port);
  logger.log(`Application is running on: ${await app.getUrl()}`);
}

bootstrap().catch((error) => {
  logger.error(error instanceof Error ? error.stack : String(error));
  process.exit(1);
});
