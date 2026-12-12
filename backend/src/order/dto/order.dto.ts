// Один билет (схема Ticket в film.yml)
export class TicketDto {
  film: string;
  session: string;
  daytime: string;
  row: number;
  seat: number;
  price: number;
}

// Тело запроса POST /order
export class CreateOrderDto {
  email: string;
  phone: string;
  tickets: TicketDto[];
}

// Подтверждённый билет: те же данные плюс id
export class OrderResultDto extends TicketDto {
  id: string;
}
