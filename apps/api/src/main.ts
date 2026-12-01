import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { FieldError, GlobalHttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bufferLogs: true,
  });

  const configService = app.get(ConfigService);
  const port = configService.get<number>('port') ?? 4000;
  const allowedOrigins = configService.get<string[]>('allowedOrigins') ?? [];
  const trustProxy = configService.get<boolean>('trustProxy') ?? false;
  const sessionCookieName =
    configService.get<string>('sessionCookieName') ?? 'taskflow_session';

  if (trustProxy) {
    app.set('trust proxy', 1);
  }

  app.enableShutdownHooks();
  app.use(helmet());
  app.use(cookieParser());

  app.enableCors({
    origin: (
      origin: string | undefined,
      callback: (err: Error | null, allow?: boolean) => void,
    ) => {
      if (!origin) {
        callback(null, true);
        return;
      }
      if (allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error('Origin not allowed by CORS'), false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-CSRF-Token', 'X-Request-Id'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: (errors) => {
        const fieldErrors: FieldError[] = errors.flatMap((err) => {
          const constraints = err.constraints
            ? Object.values(err.constraints)
            : ['Invalid value'];
          return constraints.map((msg) => ({
            field: err.property,
            message: msg,
          }));
        });
        return new BadRequestException({
          code: 'VALIDATION_ERROR',
          message: 'Validation failed',
          fieldErrors,
        });
      },
    }),
  );

  app.useGlobalFilters(new GlobalHttpExceptionFilter());

  const swaggerConfig = new DocumentBuilder()
    .setTitle('TaskFlow API')
    .setDescription(
      `Personal task management REST API. Protected endpoints require the ${sessionCookieName} HttpOnly cookie, and state-changing requests require an allowed Origin and matching X-CSRF-Token header from GET /auth/csrf.`,
    )
    .setVersion('0.1.0')
    .addCookieAuth(sessionCookieName)
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document);

  await app.listen(port);
}

void bootstrap();
