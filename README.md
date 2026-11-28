# Лабораторная работа №7 - SQLite и CRUD-операции

Вариант 19 - Подписки пользователей.

Выполнила: Елизавета, группа 932403

REST API на Express для работы с подписками. Данные хранятся в базе SQLite (файл `database.db`), таблица создаётся автоматически при первом запуске. Для удобной проверки есть страница с формой и таблицей.

## Запуск

```
npm install
npm start
```

Потом открыть в браузере http://localhost:3007

## Структура

- `db.js` - подключение к SQLite и создание таблицы `subscriptions`
- `subscriptions.js` - CRUD-функции (SELECT, INSERT, UPDATE, DELETE)
- `routes.js` - маршруты `/api/subscriptions` и проверка данных
- `server.js` - запуск сервера
- `public/` - страница для браузера (`index.html`, `style.css`)

## Таблица

| Поле | Тип | Описание |
|---|---|---|
| id | INTEGER | номер записи, ставится автоматически |
| user_id | INTEGER | id пользователя |
| plan_type | TEXT | тариф: basic, premium, family |
| start_date | TEXT | дата начала в формате ГГГГ-ММ-ДД |
| is_active | INTEGER | 1 - активна, 0 - нет (по умолчанию 1) |
| end_date | TEXT | дата отключения, пусто пока подписка активна |

## Маршруты

- `GET /api/subscriptions` - список подписок, сортировка по `start_date` (новые сверху)
- `GET /api/subscriptions?is_active=true` - только активные (`false` - только неактивные)
- `GET /api/subscriptions/:id` - одна подписка
- `POST /api/subscriptions` - создать подписку, тело: `{ "user_id": 1, "plan_type": "basic", "start_date": "2026-01-10" }`
- `PUT /api/subscriptions/:id` - изменить статус, тело: `{ "is_active": false }`
- `DELETE /api/subscriptions/:id` - удалить подписку

При отключении подписки (`is_active: false`) в `end_date` записывается текущая дата и время. При повторном включении `end_date` очищается.

## Ошибки

- `400` - неверная дата (например `2026-02-30` или `abc`), пустой `plan_type`, неправильный `user_id`
- `404` - подписки с таким id нет
- `409` - у пользователя уже есть активная подписка

## Как проверить

На странице добавить несколько подписок с разными датами - новые встают выше. Кнопка «Деактивировать» меняет статус и ставит `end_date`, фильтр показывает только активные или неактивные, «Удалить» удаляет запись.

Ошибку 400 удобно проверить из PowerShell, потому что на странице дата выбирается календарём:

```
Invoke-RestMethod -Method Post -Uri http://localhost:3007/api/subscriptions -ContentType 'application/json' -Body '{"user_id":7,"plan_type":"basic","start_date":"2026-02-30"}'
```

## Скриншоты

Главная страница:

![Главная](screenshots/main.png)

Фильтр «Только активные»:

![Фильтр](screenshots/filter.jpg)

Ошибка 409 - вторая активная подписка у того же пользователя:

![Ошибка 409](screenshots/error-409.jpg)
