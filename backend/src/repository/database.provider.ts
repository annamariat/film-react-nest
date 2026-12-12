import mongoose, { Connection } from 'mongoose';

import { AppConfig, CONFIG } from '../app.config.provider';

export const DATABASE = 'DATABASE';

// Подключение к MongoDB по адресу из настроек (.env → DATABASE_URL)
export const databaseProvider = {
  provide: DATABASE,
  useFactory: (config: AppConfig): Promise<Connection> =>
    mongoose.createConnection(config.database.url).asPromise(),
  inject: [CONFIG],
};
