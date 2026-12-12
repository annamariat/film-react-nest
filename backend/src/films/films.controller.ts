import { Controller, Get, Param } from '@nestjs/common';

import { FilmsService } from './films.service';
import { FilmDto, ListResponseDto, ScheduleDto } from './dto/films.dto';

@Controller('films')
export class FilmsController {
  constructor(private readonly filmsService: FilmsService) {}

  // GET /api/afisha/films/
  @Get()
  findAll(): Promise<ListResponseDto<FilmDto>> {
    return this.filmsService.findAll();
  }

  // GET /api/afisha/films/:id/schedule
  @Get(':id/schedule')
  findSchedule(@Param('id') id: string): Promise<ListResponseDto<ScheduleDto>> {
    return this.filmsService.findSchedule(id);
  }
}
