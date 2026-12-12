import { Schema } from 'mongoose';

import { FilmWithScheduleDto, ScheduleDto } from '../films/dto/films.dto';

// Сеанс хранится поддокументом внутри фильма
const scheduleSchema = new Schema<ScheduleDto>(
  {
    id: { type: String, required: true },
    daytime: { type: String, required: true },
    hall: { type: Number, required: true },
    rows: { type: Number, required: true },
    seats: { type: Number, required: true },
    price: { type: Number, required: true },
    taken: { type: [String], default: [] },
  },
  { _id: false },
);

// Фильм — документ коллекции films
export const filmSchema = new Schema<FilmWithScheduleDto>({
  id: { type: String, required: true, unique: true },
  rating: { type: Number, required: true },
  director: { type: String, required: true },
  tags: { type: [String], default: [] },
  image: { type: String, required: true },
  cover: { type: String, required: true },
  title: { type: String, required: true },
  about: { type: String, required: true },
  description: { type: String, required: true },
  schedule: { type: [scheduleSchema], default: [] },
});
