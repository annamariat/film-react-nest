# FILM! — бронирование билетов в кино

[![Автотесты](https://github.com/annamariat/film-react-nest/actions/workflows/tests.yml/badge.svg)](https://github.com/annamariat/film-react-nest/actions/workflows/tests.yml)

Онлайн-сервис кинотеатра: можно посмотреть афишу, выбрать сеанс, отметить места в зале и забронировать билеты.
Фронтенд на React был готов в стартовом наборе Яндекс Практикума, **бэкенд на Nest.js написан мной** в учебном проекте «Модульный API-сервис».

## Что сделано

### Часть 1 — бэкенд на Nest.js и MongoDB (16-й спринт)
- Контроллеры и сервисы `films` и `order` созданы с помощью Nest CLI. В контроллерах нет бизнес-логики: они только передают управление сервисам.
- Классы DTO описывают запросы и ответы по схеме OpenAPI из файла `film.yml`.
- Заказ проверяется через `ValidationPipe` и `class-validator`: если в заказе нет билетов или у билета не указан сеанс, сервер отвечает `400`.
- Работа с базой вынесена в отдельный слой — репозиторий.
- Бронирование мест: занятые кресла хранятся в поле `taken` в виде `ряд:кресло`. Одно место нельзя занять дважды, а кресло вне зала забронировать нельзя.
- Картинки афиш раздаются из папки `public` по адресу `/content/afisha/*`.
- Все настройки берутся из `.env` через `ConfigModule`.

### Часть 2 — переход на PostgreSQL (17-й спринт)
- MongoDB и mongoose заменены на **PostgreSQL** и **TypeORM**.
- Фильм хранится в двух таблицах — `films` и `schedules` — со связью «один фильм → много сеансов».
- Сервисы работают с интерфейсом `FilmsRepository`, а его реализация `FilmsPostgresRepository` подставляется через внедрение зависимостей. Поэтому при смене базы контроллеры и сервисы не изменились.
- Бронирование выполняется в транзакции с блокировкой строки сеанса, поэтому одновременные заказы не продадут одно место дважды.

### Часть 3 — логи, тесты, Docker и деплой (18-й спринт)
- Три логгера: `DevLogger` (цветной, для разработки), `JsonLogger` и `TskvLogger`. Нужный выбирается переменной `LOGGER` в `.env`.
- Jest-тесты логгеров и контроллеров: `npm test` в папке `backend`.
- Dockerfile для бэкенда и фронтенда с многоэтапной сборкой: в итоговый образ не попадают исходники и dev-зависимости.
- `nginx` отдаёт сайт и пересылает `/api/` и `/content/` бэкенду; `docker-compose.yml` поднимает базу, бэкенд, фронтенд, nginx (порт 80) и pgAdmin (порт 8080).
- GitHub Action собирает образы при каждом pull request и публикует их в GitHub Container Registry (ghcr.io) при слиянии в `main`.

## Опубликованный сайт

- **Сайт:** https://film-react-nest-co5t.onrender.com
- **API:** https://film-react-nest-api.onrender.com/api/afisha/films

Всё размещено на бесплатных тарифах, без банковской карты:
- бэкенд — Docker-образ из `backend/Dockerfile` на [Render](https://render.com) (Free web service);
- фронтенд — статический сайт на Render;
- база PostgreSQL — [Neon](https://neon.com) (Free plan), подключение с шифрованием (`DATABASE_SSL=true`).

Бесплатный сервер Render засыпает, если на сайт 15 минут никто не заходит, поэтому первое открытие может занять около минуты.
Render не запускает `docker-compose`, поэтому nginx и pgAdmin в этом деплое не используются: их можно поднять локально через `docker compose up -d --build`.

## Технологии

**Бэкенд:** Nest.js 10, TypeScript, TypeORM, PostgreSQL, class-validator, ESLint, Prettier
**Фронтенд (из стартового набора):** React, TypeScript, Vite, SCSS
**Проверка:** автотесты Яндекс Практикума в GitHub Actions

## API

Все адреса начинаются с `/api/afisha`. Полное описание — в [`film.yml`](film.yml).

| Метод | Адрес | Что делает |
|---|---|---|
| `GET` | `/films/` | список фильмов: `{ total, items }` |
| `GET` | `/films/:id/schedule` | сеансы фильма; если фильма нет — `404` |
| `POST` | `/order` | бронирование билетов; повторная бронь места — `400` |
| `GET` | `/content/afisha/*` | картинки афиш (без префикса `/api/afisha`) |

Пример заказа:

```json
{
  "email": "test@test.ru",
  "phone": "+7 (000) 000-00-00",
  "tickets": [
    {
      "film": "0e33c7f6-27a7-4aa0-8e61-65d7e5effecf",
      "session": "f2e429b0-685d-41f8-a8cd-1d8cb63b99ce",
      "daytime": "2024-06-28T10:00:53+03:00",
      "row": 2,
      "seat": 3,
      "price": 350
    }
  ]
}
```

## Как запустить у себя

Нужны **Node.js 18+** и **PostgreSQL 16**.

### 1. База данных

**Через Docker.** В корне проекта выполните:

```bash
docker-compose up -d
docker exec -i postgres_container psql -U postgres -d films < backend/test/prac.init.sql
docker exec -i postgres_container psql -U postgres -d films < backend/test/prac.films.sql
docker exec -i postgres_container psql -U postgres -d films < backend/test/prac.shedules.sql
```

**Без Docker.** Подключитесь к PostgreSQL как `postgres` и создайте пользователя и базу:

```sql
CREATE ROLE prac LOGIN PASSWORD 'prac';
CREATE DATABASE films OWNER prac;
```

Затем заполните базу:

```bash
psql -U postgres -d films -f backend/test/prac.init.sql
psql -U postgres -d films -f backend/test/prac.films.sql
psql -U postgres -d films -f backend/test/prac.shedules.sql
```

### 2. Бэкенд

```bash
cd backend
npm ci
```

Создайте файл `backend/.env` по примеру `backend/.env.example`:

| Переменная | Что означает | Пример |
|---|---|---|
| `PORT` | порт сервера | `3000` |
| `DATABASE_DRIVER` | тип базы | `postgres` |
| `DATABASE_URL` | адрес базы | `postgres://localhost:5432/films` |
| `DATABASE_USERNAME` | пользователь базы | `postgres` |
| `DATABASE_PASSWORD` | пароль пользователя | `postgres` |

Запустите сервер:

```bash
npm run start:dev
```

### 3. Фронтенд

```bash
cd frontend
npm ci
npm run dev
```

Если бэкенд работает не на порту 3000, создайте `frontend/.env`:

```
VITE_API_URL=http://localhost:3000/api/afisha
VITE_CDN_URL=http://localhost:3000/content/afisha
```

## Проверка

Линтер:

```bash
cd backend
npm run lint
```

Автотесты API Практикума. Запустите бэкенд на **отдельной тестовой базе**, потому что тесты создают свои данные. Затем в другой папке выполните:

```bash
git clone https://git.sourcecraft.dev/practicum/tests-migrate-db.git
cd tests-migrate-db
# тестовый фильм, который ищут проверки
psql -U postgres -d films_test -f data/ci-fixture.sql
BASE_URL=http://localhost:3000/api/afisha/ \
POSTGRES_TEST_URL=postgres://prac:prac@localhost:5432/films_test \
bash api/run.sh --project=postgres
```

`POSTGRES_TEST_URL` нужен тестам, чтобы напрямую проверить, что места сохранились в таблице `schedules`.

Эти же проверки автоматически запускаются в GitHub Actions при каждой отправке кода.

---

Учебный проект курса «Фулстек-разработчик» Яндекс Практикума.
