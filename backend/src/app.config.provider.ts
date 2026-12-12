import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export const CONFIG = 'CONFIG';

export interface AppConfigDatabase {
  driver: string;
  url: string;
  username: string;
  password: string;
  // Шифрованное подключение (нужно облачным базам, например Neon)
  ssl: boolean;
}

export interface AppConfig {
  port: number;
  // Какой логгер использовать: dev, json или tskv
  logger: string;
  database: AppConfigDatabase;
}

// Все настройки приложения собираются в одном месте из .env через ConfigService
export const configProvider = {
  provide: CONFIG,
  useFactory: (configService: ConfigService): AppConfig => ({
    port: Number(configService.get<string>('PORT', '3000')),
    logger: configService.get<string>('LOGGER', 'dev'),
    database: {
      driver: configService.get<string>('DATABASE_DRIVER', 'postgres'),
      url: configService.get<string>(
        'DATABASE_URL',
        'postgres://localhost:5432/films',
      ),
      username: configService.get<string>('DATABASE_USERNAME'),
      password: configService.get<string>('DATABASE_PASSWORD'),
      ssl: configService.get<string>('DATABASE_SSL', 'false') === 'true',
    },
  }),
  inject: [ConfigService],
};

// Делаем настройки доступными во всех модулях приложения
@Global()
@Module({
  providers: [configProvider],
  exports: [configProvider],
})
export class AppConfigModule {}
