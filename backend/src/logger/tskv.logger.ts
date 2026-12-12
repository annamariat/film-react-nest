import { Injectable, LoggerService } from '@nestjs/common';

// Значение в TSKV — всегда строка без табуляций и переносов
function toTskvValue(value: unknown): string {
  const text = typeof value === 'string' ? value : JSON.stringify(value);
  return String(text)
    .replace(/\\/g, '\\\\')
    .replace(/\t/g, '\\t')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r');
}

// Логгер для других машин: формат TSKV (Tab-Separated Key-Value).
// Пример записи: level=log\tmessage=Сервер запущен\n
@Injectable()
export class TskvLogger implements LoggerService {
  formatMessage(
    level: string,
    message: unknown,
    ...optionalParams: unknown[]
  ): string {
    const fields: Record<string, unknown> = { level, message };
    optionalParams.forEach((param, index) => {
      fields[`param${index}`] = param;
    });
    const record = Object.entries(fields)
      .map(([key, value]) => `${key}=${toTskvValue(value)}`)
      .join('\t');
    return `${record}\n`;
  }

  private write(level: string, message: unknown, optionalParams: unknown[]) {
    process.stdout.write(this.formatMessage(level, message, ...optionalParams));
  }

  log(message: unknown, ...optionalParams: unknown[]) {
    this.write('log', message, optionalParams);
  }

  error(message: unknown, ...optionalParams: unknown[]) {
    this.write('error', message, optionalParams);
  }

  warn(message: unknown, ...optionalParams: unknown[]) {
    this.write('warn', message, optionalParams);
  }

  debug(message: unknown, ...optionalParams: unknown[]) {
    this.write('debug', message, optionalParams);
  }

  verbose(message: unknown, ...optionalParams: unknown[]) {
    this.write('verbose', message, optionalParams);
  }

  fatal(message: unknown, ...optionalParams: unknown[]) {
    this.write('fatal', message, optionalParams);
  }
}
