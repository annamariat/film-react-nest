import { JsonLogger } from './json.logger';

describe('JsonLogger: логи в формате JSON', () => {
  let logger: JsonLogger;

  beforeEach(() => {
    logger = new JsonLogger();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('formatMessage возвращает JSON с уровнем, сообщением и параметрами', () => {
    const result = logger.formatMessage('log', 'Сервер запущен', 'Main');

    expect(JSON.parse(result)).toEqual({
      level: 'log',
      message: 'Сервер запущен',
      optionalParams: ['Main'],
    });
  });

  it('formatMessage сохраняет объект в сообщении как объект', () => {
    const result = logger.formatMessage('debug', { film: 'id-1', seats: 2 });

    expect(JSON.parse(result).message).toEqual({ film: 'id-1', seats: 2 });
  });

  it('log пишет в console.log одну строку JSON с уровнем log', () => {
    const spy = jest.spyOn(console, 'log').mockImplementation(() => {});

    logger.log('Привет', 'FilmsController');

    expect(spy).toHaveBeenCalledTimes(1);
    expect(JSON.parse(spy.mock.calls[0][0])).toEqual({
      level: 'log',
      message: 'Привет',
      optionalParams: ['FilmsController'],
    });
  });

  it('error пишет в console.error с уровнем error', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});

    logger.error('Ошибка базы');

    expect(JSON.parse(spy.mock.calls[0][0])).toMatchObject({
      level: 'error',
      message: 'Ошибка базы',
    });
  });

  it('warn пишет в console.warn с уровнем warn', () => {
    const spy = jest.spyOn(console, 'warn').mockImplementation(() => {});

    logger.warn('Медленный запрос');

    expect(JSON.parse(spy.mock.calls[0][0])).toMatchObject({ level: 'warn' });
  });
});
