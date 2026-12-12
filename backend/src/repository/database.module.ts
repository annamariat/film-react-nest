import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AppConfig, CONFIG } from '../app.config.provider';
import { Film } from './entities/film.entity';
import { Schedule } from './entities/schedule.entity';
import { FilmsRepository } from './films.repository';
import { FilmsPostgresRepository } from './films.postgres.repository';

@Module({
  imports: [
    // Подключение к PostgreSQL по настройкам из .env
    TypeOrmModule.forRootAsync({
      inject: [CONFIG],
      useFactory: (config: AppConfig) => {
        if (config.database.driver !== 'postgres') {
          throw new Error(
            `DATABASE_DRIVER="${config.database.driver}" не поддерживается, укажите postgres`,
          );
        }
        // TypeORM берёт логин из url, если он там есть, поэтому
        // разбираем адрес на части, а логин и пароль передаём отдельно
        const url = new URL(config.database.url);
        return {
          type: 'postgres',
          host: url.hostname,
          port: Number(url.port || 5432),
          database: url.pathname.slice(1),
          username: config.database.username,
          password: config.database.password,
          ssl: config.database.ssl,
          entities: [Film, Schedule],
          // Таблицы создаются SQL-скриптами из backend/test, не автоматически
          synchronize: false,
        };
      },
    }),
    TypeOrmModule.forFeature([Film, Schedule]),
  ],
  providers: [{ provide: FilmsRepository, useClass: FilmsPostgresRepository }],
  exports: [FilmsRepository],
})
export class DatabaseModule {}
