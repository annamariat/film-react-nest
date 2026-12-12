import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { isUUID } from 'class-validator';

import { FilmsRepository } from './films.repository';
import { Film } from './entities/film.entity';
import { Schedule } from './entities/schedule.entity';
import { FilmDto, ScheduleDto } from '../films/dto/films.dto';

// Хранилище фильмов в PostgreSQL через репозитории TypeORM.
// Наружу отдаются DTO, а не сущности TypeORM.
@Injectable()
export class FilmsPostgresRepository implements FilmsRepository {
  constructor(
    @InjectRepository(Film) private readonly films: Repository<Film>,
    @InjectRepository(Schedule)
    private readonly schedules: Repository<Schedule>,
  ) {}

  private toFilmDto(film: Film): FilmDto {
    return {
      id: film.id,
      rating: film.rating,
      director: film.director,
      tags: film.tags,
      image: film.image,
      cover: film.cover,
      title: film.title,
      about: film.about,
      description: film.description,
    };
  }

  private toScheduleDto(session: Schedule): ScheduleDto {
    return {
      id: session.id,
      daytime: session.daytime,
      hall: session.hall,
      rows: session.rows,
      seats: session.seats,
      price: session.price,
      taken: session.taken,
    };
  }

  async findAll(): Promise<FilmDto[]> {
    const films = await this.films.find();
    return films.map((film) => this.toFilmDto(film));
  }

  async findSchedule(filmId: string): Promise<ScheduleDto[] | null> {
    // В PostgreSQL id имеет тип uuid: другая строка вызвала бы ошибку базы
    if (!isUUID(filmId)) {
      return null;
    }
    const film = await this.films.findOne({
      where: { id: filmId },
      relations: { schedule: true },
      order: { schedule: { daytime: 'ASC' } },
    });
    if (!film) {
      return null;
    }
    return film.schedule.map((session) => this.toScheduleDto(session));
  }

  async takeSeats(
    filmId: string,
    sessionId: string,
    seats: string[],
  ): Promise<boolean> {
    // Транзакция с блокировкой строки сеанса: пока мы проверяем и
    // сохраняем места, другой заказ на этот сеанс подождёт.
    return this.schedules.manager.transaction(async (manager) => {
      const session = await manager.findOne(Schedule, {
        where: { id: sessionId, filmId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!session || seats.some((seat) => session.taken.includes(seat))) {
        return false;
      }
      session.taken = [...session.taken, ...seats];
      await manager.save(session);
      return true;
    });
  }
}
