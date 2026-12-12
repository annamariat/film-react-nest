import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';

import { FilmsRepository } from '../repository/films.repository';
import { ListResponseDto } from '../films/dto/films.dto';
import { CreateOrderDto, OrderResultDto, TicketDto } from './dto/order.dto';

@Injectable()
export class OrderService {
  constructor(private readonly filmsRepository: FilmsRepository) {}

  async create(
    order: CreateOrderDto,
  ): Promise<ListResponseDto<OrderResultDto>> {
    // Группируем билеты по сеансам: "фильм/сеанс" → места "ряд:кресло"
    const groups = new Map<string, { ticket: TicketDto; seats: string[] }>();
    for (const ticket of order.tickets) {
      const key = `${ticket.film}/${ticket.session}`;
      const seat = `${ticket.row}:${ticket.seat}`;
      const group = groups.get(key) ?? { ticket, seats: [] };
      if (group.seats.includes(seat)) {
        throw new BadRequestException(`Место ${seat} указано в заказе дважды`);
      }
      group.seats.push(seat);
      groups.set(key, group);
    }

    // Сначала проверяем все сеансы, чтобы не занять места частично
    for (const { ticket, seats } of groups.values()) {
      const schedule = await this.filmsRepository.findSchedule(ticket.film);
      const session = schedule?.find(({ id }) => id === ticket.session);
      if (!session) {
        throw new NotFoundException(`Сеанс ${ticket.session} не найден`);
      }
      for (const seat of seats) {
        const [row, place] = seat.split(':').map(Number);
        if (row > session.rows || place > session.seats) {
          throw new BadRequestException(`Места ${seat} нет в зале`);
        }
        if (session.taken.includes(seat)) {
          throw new BadRequestException(`Место ${seat} уже занято`);
        }
      }
    }

    // Занимаем места. Репозиторий сам не даст занять кресло второй раз
    for (const { ticket, seats } of groups.values()) {
      const saved = await this.filmsRepository.takeSeats(
        ticket.film,
        ticket.session,
        seats,
      );
      if (!saved) {
        throw new BadRequestException('Выбранные места уже заняты');
      }
    }

    const items = order.tickets.map((ticket) => ({
      ...ticket,
      id: randomUUID(),
    }));
    return { total: items.length, items };
  }
}
