import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';

import { OrderController } from './order.controller';
import { OrderService } from './order.service';
import { FilmsRepository } from '../repository/films.repository';
import { CreateOrderDto, TicketDto } from './dto/order.dto';
import { ScheduleDto } from '../films/dto/films.dto';

// Репозиторий заменён заглушкой, сервис бронирования — настоящий
const session: ScheduleDto = {
  id: 'session-1',
  daytime: '2024-06-28T10:00:53+03:00',
  hall: 0,
  rows: 5,
  seats: 10,
  price: 350,
  taken: ['1:1'],
};

function ticket(row: number, seat: number): TicketDto {
  return {
    film: 'film-1',
    session: 'session-1',
    daytime: session.daytime,
    row,
    seat,
    price: 350,
  };
}

function order(...tickets: TicketDto[]): CreateOrderDto {
  return { email: 'test@test.ru', phone: '+70000000000', tickets };
}

describe('OrderController', () => {
  let controller: OrderController;
  const repository = {
    findAll: jest.fn(),
    findSchedule: jest.fn(),
    takeSeats: jest.fn(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    repository.findSchedule.mockResolvedValue([session]);
    repository.takeSeats.mockResolvedValue(true);

    const moduleRef = await Test.createTestingModule({
      controllers: [OrderController],
      providers: [
        OrderService,
        { provide: FilmsRepository, useValue: repository },
      ],
    }).compile();

    controller = moduleRef.get(OrderController);
  });

  describe('POST /order', () => {
    it('бронирует свободные места и возвращает билеты с id', async () => {
      const result = await controller.create(order(ticket(2, 3), ticket(2, 4)));

      expect(result.total).toBe(2);
      expect(result.items).toMatchObject([
        { film: 'film-1', session: 'session-1', row: 2, seat: 3 },
        { film: 'film-1', session: 'session-1', row: 2, seat: 4 },
      ]);
      expect(typeof result.items[0].id).toBe('string');
      expect(repository.takeSeats).toHaveBeenCalledWith('film-1', 'session-1', [
        '2:3',
        '2:4',
      ]);
    });

    it('отказывает, если место уже занято', async () => {
      await expect(controller.create(order(ticket(1, 1)))).rejects.toThrow(
        BadRequestException,
      );
      expect(repository.takeSeats).not.toHaveBeenCalled();
    });

    it('отказывает, если одно место указано в заказе дважды', async () => {
      await expect(
        controller.create(order(ticket(2, 2), ticket(2, 2))),
      ).rejects.toThrow(BadRequestException);
    });

    it('отказывает, если такого места нет в зале', async () => {
      await expect(controller.create(order(ticket(9, 1)))).rejects.toThrow(
        BadRequestException,
      );
    });

    it('отвечает 404, если сеанс не найден', async () => {
      repository.findSchedule.mockResolvedValue([]);

      await expect(controller.create(order(ticket(2, 2)))).rejects.toThrow(
        NotFoundException,
      );
    });

    it('отказывает, если место заняли одновременно с нами', async () => {
      repository.takeSeats.mockResolvedValue(false);

      await expect(controller.create(order(ticket(3, 3)))).rejects.toThrow(
        BadRequestException,
      );
    });
  });
});
