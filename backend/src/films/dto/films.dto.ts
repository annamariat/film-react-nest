// Сеанс фильма (схема Shedule в film.yml)
export class ScheduleDto {
  id: string;
  daytime: string;
  hall: number;
  rows: number;
  seats: number;
  price: number;
  taken: string[];
}

// Фильм (схема Film в film.yml)
export class FilmDto {
  id: string;
  rating: number;
  director: string;
  tags: string[];
  image: string;
  cover: string;
  title: string;
  about: string;
  description: string;
}

// Фильм вместе с расписанием — так он хранится в базе
export class FilmWithScheduleDto extends FilmDto {
  schedule: ScheduleDto[];
}

// Общий вид ответа со списком: { total, items }
export class ListResponseDto<T> {
  total: number;
  items: T[];
}
