import { Inject, Injectable } from '@nestjs/common';
import { Connection, Model } from 'mongoose';

import { DATABASE } from './database.provider';
import { filmSchema } from './film.schema';
import {
  FilmDto,
  FilmWithScheduleDto,
  ScheduleDto,
} from '../films/dto/films.dto';

// Вся работа с базой фильмов — только здесь.
// Наружу отдаются DTO, а не документы mongoose.
@Injectable()
export class FilmsRepository {
  private readonly films: Model<FilmWithScheduleDto>;

  constructor(@Inject(DATABASE) connection: Connection) {
    this.films = connection.model<FilmWithScheduleDto>(
      'Film',
      filmSchema,
      'films',
    );
  }

  private toFilmDto(film: FilmWithScheduleDto): FilmDto {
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

  private toScheduleDto(session: ScheduleDto): ScheduleDto {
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
    const films = await this.films.find({}).lean();
    return films.map((film) => this.toFilmDto(film));
  }

  // null — если фильма с таким id нет
  async findSchedule(filmId: string): Promise<ScheduleDto[] | null> {
    const film = await this.films.findOne({ id: filmId }).lean();
    if (!film) {
      return null;
    }
    return film.schedule.map((session) => this.toScheduleDto(session));
  }

  // Добавляет места в taken одним атомарным запросом.
  // Обновление сработает, только если ни одно из мест ещё не занято.
  // Возвращает false, если сеанс не найден или место уже заняли.
  async takeSeats(
    filmId: string,
    sessionId: string,
    seats: string[],
  ): Promise<boolean> {
    const result = await this.films.updateOne(
      {
        id: filmId,
        schedule: { $elemMatch: { id: sessionId, taken: { $nin: seats } } },
      },
      { $push: { 'schedule.$.taken': { $each: seats } } },
    );
    return result.modifiedCount === 1;
  }
}
