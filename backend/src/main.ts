import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import 'dotenv/config';

import { AppModule } from './app.module';
import { AppConfig, CONFIG } from './app.config.provider';
import { createLogger } from './logger/create-logger';

async function bootstrap() {
  // bufferLogs: логи копятся в памяти, пока не подключён нужный логгер
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const config = app.get<AppConfig>(CONFIG);
  app.useLogger(createLogger(config.logger));

  app.useGlobalPipes(new ValidationPipe({ transform: true }));
  app.setGlobalPrefix('api/afisha');
  app.enableCors();

  await app.listen(config.port);
}
bootstrap();
