import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';

import { CreateOrderDto, OrderResultDto } from './dto/order.dto';
import { ListResponseDto } from '../films/dto/films.dto';

@Injectable()
export class OrderService {
  // Пустышка: на шаге 3 здесь появится проверка и сохранение занятых мест
  async create(
    order: CreateOrderDto,
  ): Promise<ListResponseDto<OrderResultDto>> {
    const items = order.tickets.map((ticket) => ({
      ...ticket,
      id: randomUUID(),
    }));
    return { total: items.length, items };
  }
}
