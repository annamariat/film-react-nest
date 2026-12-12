import { FilmDto, ScheduleDto } from '../films/dto/films.dto';

// Интерфейс хранилища фильмов. Сервисы знают только о нём,
// а какая база стоит за ним (MongoDB, PostgreSQL) — им всё равно.
// Абстрактный класс, а не interface: так его можно использовать
// как токен для внедрения зависимостей в Nest.
export abstract class FilmsRepository {
  abstract findAll(): Promise<FilmDto[]>;

  // null — если фильма с таким id нет
  abstract findSchedule(filmId: string): Promise<ScheduleDto[] | null>;

  // false — если сеанс не найден или какое-то место уже занято
  abstract takeSeats(
    filmId: string,
    sessionId: string,
    seats: string[],
  ): Promise<boolean>;
}
