import { TskvLogger } from './tskv.logger';

describe('TskvLogger: логи в формате TSKV', () => {
  let logger: TskvLogger;

  beforeEach(() => {
    logger = new TskvLogger();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('formatMessage разделяет поля табуляцией и заканчивает запись переносом строки', () => {
    const result = logger.formatMessage('log', 'Сервер запущен', 'Main');

    expect(result).toBe('level=log\tmessage=Сервер запущен\tparam0=Main\n');
  });

  it('formatMessage без дополнительных параметров содержит только уровень и сообщение', () => {
    expect(logger.formatMessage('warn', 'Внимание')).toBe(
      'level=warn\tmessage=Внимание\n',
    );
  });

  it('formatMessage экранирует табуляцию и перенос строки внутри значения', () => {
    const result = logger.formatMessage('error', 'строка1\nстрока2\tконец');

    expect(result).toBe('level=error\tmessage=строка1\\nстрока2\\tконец\n');
    // В записи ровно один настоящий перенос строки — в самом конце
    expect(result.split('\n')).toHaveLength(2);
  });

  it('formatMessage превращает объект в строку JSON', () => {
    const result = logger.formatMessage('debug', { seats: 2 });

    expect(result).toBe('level=debug\tmessage={"seats":2}\n');
  });

  it('log пишет готовую запись в stdout', () => {
    const spy = jest
      .spyOn(process.stdout, 'write')
      .mockImplementation(() => true);

    logger.log('Привет', 'FilmsController');

    expect(spy).toHaveBeenCalledWith(
      'level=log\tmessage=Привет\tparam0=FilmsController\n',
    );
  });

  it('error пишет запись с уровнем error', () => {
    const spy = jest
      .spyOn(process.stdout, 'write')
      .mockImplementation(() => true);

    logger.error('Ошибка базы');

    expect(spy).toHaveBeenCalledWith('level=error\tmessage=Ошибка базы\n');
  });
});
