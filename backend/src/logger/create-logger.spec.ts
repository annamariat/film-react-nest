import { createLogger } from './create-logger';
import { DevLogger } from './dev.logger';
import { JsonLogger } from './json.logger';
import { TskvLogger } from './tskv.logger';

describe('createLogger: выбор логгера по настройке LOGGER', () => {
  it('json — JsonLogger', () => {
    expect(createLogger('json')).toBeInstanceOf(JsonLogger);
  });

  it('tskv — TskvLogger', () => {
    expect(createLogger('tskv')).toBeInstanceOf(TskvLogger);
  });

  it('dev и неизвестное значение — DevLogger', () => {
    expect(createLogger('dev')).toBeInstanceOf(DevLogger);
    expect(createLogger('что-то-другое')).toBeInstanceOf(DevLogger);
  });
});
