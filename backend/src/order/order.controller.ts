import { Body, Controller, Post } from '@nestjs/common';

import { OrderService } from './order.service';
import { CreateOrderDto, OrderResultDto } from './dto/order.dto';
import { ListResponseDto } from '../films/dto/films.dto';

@Controller('order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  // POST /api/afisha/order
  @Post()
  create(
    @Body() order: CreateOrderDto,
  ): Promise<ListResponseDto<OrderResultDto>> {
    return this.orderService.create(order);
  }
}
