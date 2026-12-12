import { ConsoleLogger, Injectable } from '@nestjs/common';

// Логгер для людей: стандартный цветной вывод Nest
@Injectable()
export class DevLogger extends ConsoleLogger {}
