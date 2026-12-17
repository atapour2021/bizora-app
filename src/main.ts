import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { mkdirSync } from 'fs';
import { join } from 'path';
import { AppModule } from './app.module';
import { GlobalHttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = app.get(ConfigService);
  const isProd = config.get<string>('NODE_ENV') === 'production';

  if (isProd) {
    const accessSecret = config.get<string>('JWT_ACCESS_SECRET', '');
    const refreshSecret = config.get<string>('JWT_REFRESH_SECRET', '');
    const devDefaults = new Set([
      'bizora-dev-access-secret-2026',
      'bizora-dev-refresh-secret-2026',
    ]);
    if (
      accessSecret.length < 32 ||
      refreshSecret.length < 32 ||
      devDefaults.has(accessSecret) ||
      devDefaults.has(refreshSecret)
    ) {
      console.error(
        'FATAL: In production, JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be set, at least 32 characters long, and not equal to dev defaults.',
      );
      process.exit(1);
    }
  }

  if (config.get<string>('TRUST_PROXY') === 'true') {
    app.set('trust proxy', 1);
  }

  app.disable('x-powered-by');
  app.use((_req: unknown, res: { setHeader: (k: string, v: string) => void }, next: () => void) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-XSS-Protection', '0');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (isProd) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  });

  mkdirSync(join(process.cwd(), 'uploads'), { recursive: true });
  app.useStaticAssets(join(process.cwd(), 'uploads'), { prefix: '/uploads' });

  app.setGlobalPrefix('api/v1');
  const corsOrigins = config
    .get<string>('CORS_ORIGIN', 'http://localhost:4200,http://127.0.0.1:4200')
    .split(',')
    .map((o) => o.trim());
  app.enableCors({
    origin: config.get<string>('NODE_ENV') === 'production' ? corsOrigins : true,
    credentials: true,
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );
  app.useGlobalFilters(new GlobalHttpExceptionFilter());

  if (!isProd || config.get<string>('ENABLE_SWAGGER') === 'true') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Bizora AI Backend API')
      .setDescription('RESTful API for Bizora AI Business Platform (SQLite + Rule-Based Engine)')
      .setVersion('1.0')
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document);
  }

  const port = config.get<number>('PORT', 3000);
  const host = config.get<string>('HOST', '0.0.0.0');
  await app.listen(port, host);
}
void bootstrap();
