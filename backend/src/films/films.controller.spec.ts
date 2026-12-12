import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';

import { FilmsController } from './films.controller';
import { FilmsService } from './films.service';
import { FilmsRepository } from '../repository/films.repository';
import { FilmDto, ScheduleDto } from './dto/films.dto';

// Базу данных заменяем заглушкой репозитория, а сервис оставляем настоящим:
// так проверяется вся цепочка контроллер → сервис без PostgreSQL.
const film: FilmDto = {
  id: 'film-1',
  rating: 8.1,
  director: 'Амелия Хьюз',
  tags: ['Рекомендуемые'],
  image: '/bg6s.jpg',
  cover: '/bg6c.jpg',
  title: 'Сон в летний день',
  about: 'Коротко о фильме',
  description: 'Подробно о фильме',
};

const session: ScheduleDto = {
  id: 'session-1',
  daytime: '2024-06-28T10:00:53+03:00',
  hall: 0,
  rows: 5,
  seats: 10,
  price: 350,
  taken: ['1:2'],
};

describe('FilmsController', () => {
  let controller: FilmsController;
  const repository = {
    findAll: jest.fn(),
    findSchedule: jest.fn(),
    takeSeats: jest.fn(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    const moduleRef = await Test.createTestingModule({
      controllers: [FilmsController],
      providers: [
        FilmsService,
        { provide: FilmsRepository, useValue: repository },
      ],
    }).compile();

    controller = moduleRef.get(FilmsController);
  });

  describe('GET /films', () => {
    it('возвращает список фильмов и их количество', async () => {
      repository.findAll.mockResolvedValue([film]);

      await expect(controller.findAll()).resolves.toEqual({
        total: 1,
        items: [film],
      });
    });

    it('возвращает пустой список, если фильмов нет', async () => {
      repository.findAll.mockResolvedValue([]);

      await expect(controller.findAll()).resolves.toEqual({
        total: 0,
        items: [],
      });
    });
  });

  describe('GET /films/:id/schedule', () => {
    it('возвращает сеансы фильма', async () => {
      repository.findSchedule.mockResolvedValue([session]);

      await expect(controller.findSchedule('film-1')).resolves.toEqual({
        total: 1,
        items: [session],
      });
      expect(repository.findSchedule).toHaveBeenCalledWith('film-1');
    });

    it('отвечает 404, если фильма нет', async () => {
      repository.findSchedule.mockResolvedValue(null);

      await expect(controller.findSchedule('nope')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });
});
