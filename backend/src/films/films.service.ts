import { Injectable } from '@nestjs/common';

import { FilmDto, ListResponseDto, ScheduleDto } from './dto/films.dto';

@Injectable()
export class FilmsService {
  // Пустышка: на шаге 2 данные будут приходить из репозитория MongoDB
  async findAll(): Promise<ListResponseDto<FilmDto>> {
    return { total: 0, items: [] };
  }

  async findSchedule(id: string): Promise<ListResponseDto<ScheduleDto>> {
    void id;
    return { total: 0, items: [] };
  }
}
