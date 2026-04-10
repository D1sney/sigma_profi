# Sigma Profi

MVP системы автоматического учета выхода на смену по сообщениям из Telegram-групп.

Проект принимает события из Telegram, определяет подтвержденные факты выхода на смену по фото и подписи, сохраняет журнал обработки, отправляет спорные случаи на ручную проверку и показывает текущее состояние в web-интерфейсе.

## Что уже реализовано

- Прием Telegram webhook через `POST /api/telegram/webhook`
- Регистрация сотрудников через личные сообщения боту
- Автообнаружение новых Telegram-групп после добавления бота
- Включение групп в обработку через web-интерфейс
- Автоматическое определение сотрудника по Telegram user id и алиасам в подписи
- Определение даты смены с учетом временного окна и перехода через полночь
- Защита от дублей сообщений и дублей отметок
- Журнал обработки со статусами `accepted`, `rejected`, `manual_review`
- Очередь ручной проверки
- Цифровая таблица смен в интерфейсе
- Хранение состояния в Neon/Postgres через `DATABASE_URL`
- Fallback на локальный JSON-файл для локальной разработки без базы

## Первая версия

Текущий MVP покрывает только подтверждение факта выхода на смену.

Сейчас система:

- отслеживает сообщения из подключенных Telegram-групп
- рассматривает как кандидат только сообщения с фото
- в очевидных случаях ставит отметку `1`
- в спорных случаях отправляет событие в `manual review`

Сейчас система не покрывает:

- окончание смены
- поздний выход как отдельный статус
- замену сотрудника
- досрочный уход
- OCR или распознавание содержимого самой фотографии

## Архитектура

- `src/server.js` — локальный HTTP-сервер
- `src/app.js` — сборка приложения
- `src/api/router.js` — все HTTP routes
- `src/services/shift-automation-service.js` — бизнес-логика
- `src/services/rule-engine.js` — правила принятия решения
- `src/services/telegram-bot-service.js` — Telegram Bot API
- `src/storage/postgres-store.js` — постоянное хранение в Postgres
- `src/storage/json-file-store.js` — локальный JSON fallback
- `src/ui/dashboard.js` — встроенный web-интерфейс
- `api/index.js` — Vercel serverless entrypoint

## Основные endpoints

```http
GET  /health
GET  /ui
GET  /api/config
GET  /api/groups
GET  /api/employees
GET  /api/messages
GET  /api/logs
GET  /api/manual-review
GET  /api/registration-sessions
GET  /api/shifts
GET  /api/shifts/table
GET  /api/telegram/status

POST /api/messages/ingest
POST /api/telegram/webhook
POST /api/telegram/setup
POST /api/groups/:groupId/configure
POST /api/manual-review/:taskId/resolve
POST /api/admin/reseed
```

## Локальный запуск

Требования:

- Node.js 22+
- npm

Установка зависимостей:

```bash
npm install
```

Создать локальный env-файл:

```bash
cp .env.example .env.local
```

Запуск в dev-режиме:

```bash
npm run dev
```

Запуск в обычном режиме:

```bash
npm start
```

По умолчанию приложение поднимается на `http://localhost:3000`.

## Переменные окружения

Шаблон лежит в [`/.env.example`](/Users/ivan3/OneDrive/Desktop/sigma_profi/.env.example).

Основные переменные:

- `APP_BASE_URL` — базовый URL приложения
- `ADMIN_TOKEN` — токен для защищенных admin-действий
- `DATABASE_URL` — строка подключения к Neon/Postgres
- `TELEGRAM_BOT_TOKEN` — токен Telegram-бота
- `TELEGRAM_WEBHOOK_SECRET` — секрет webhook
- `TELEGRAM_WEBHOOK_URL` — публичный URL webhook
- `TELEGRAM_AUTO_SETUP_WEBHOOK` — автонастройка webhook при старте

OCR-переменные оставлены как задел на будущее, но в текущем MVP не используются.

## Проверка Telegram-сценария

1. Создать бота через BotFather
2. Записать `TELEGRAM_BOT_TOKEN`
3. Отключить privacy mode у бота через `/setprivacy -> Disable`
4. Добавить бота в группу
5. В личке боту зарегистрировать сотрудника через `/register`
6. В web-интерфейсе включить найденную группу в обработку
7. Отправлять в группу обычные фото с подписью

Важно:

- обычный текст без фото не считается подтверждением смены
- фото, отправленное как файл, сейчас не считается обычным Telegram photo
- бот в первой версии не обязан отвечать в группу сообщением
- результат обработки виден в `Журнале обработки`, `Manual review` и `Таблице смен`

## Деплой на Vercel

Проект адаптирован под Vercel Functions.

Ключевые файлы:

- [`/api/index.js`](/Users/ivan3/OneDrive/Desktop/sigma_profi/api/index.js)
- [`/vercel.json`](/Users/ivan3/OneDrive/Desktop/sigma_profi/vercel.json)

Базовый поток:

1. Привязать проект к Vercel
2. Добавить env-переменные
3. Подключить Neon и получить `DATABASE_URL`
4. Выкатить production deployment
5. Проверить `/api/telegram/status` и `/ui`

## Тесты

Запуск:

```bash
npm test
```

Покрыты ключевые сценарии:

- принятие очевидной отметки
- защита от дублей
- manual review
- регистрация сотрудника
- автообнаружение группы
- совместимость со старым форматом состояния
- корректная работа Telegram webhook setup

## Ограничения

- нет интеграции с Excel, Google Sheets или внешней учетной системой
- нет OCR и анализа содержимого фото
- нет сценария окончания смены
- нет полноценной пользовательской аутентификации в web, кроме `ADMIN_TOKEN` для admin-действий
- спорные случаи пока решаются через API и просмотр в интерфейсе

## Production

- Dashboard: [https://sigmaprofi.vercel.app/ui](https://sigmaprofi.vercel.app/ui)
- Health: [https://sigmaprofi.vercel.app/health](https://sigmaprofi.vercel.app/health)
