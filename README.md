# Books API

Сервис учёта книг с аутентификацией, ролями и отзывами.

## Стек
Node.js, Express, Prisma 8, PostgreSQL, JWT, Swagger, Jest, Docker.

## Запуск локально
```bash
npm install
# Запусти базу через Docker:
docker run --name books-db -e POSTGRES_USER=user -e POSTGRES_PASSWORD=password -e POSTGRES_DB=mydb -p 5432:5432 -d postgres:15
# Примени схему:
npx prisma contract emit
npx prisma db init
# Запусти сервер:
npm run dev