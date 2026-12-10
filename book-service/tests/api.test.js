require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
process.env.JWT_SECRET = 'test-secret';
process.env.REFRESH_SECRET = 'test-refresh';

const request = require('supertest');
const app = require('../src/app');
const db = require('../src/config/db');

let userToken;
let bookId;

beforeAll(async () => {
  await db.orm.public.Review.where({}).deleteAll();
  await db.orm.public.Book.where({}).deleteAll();
  await db.orm.public.User.where({}).deleteAll();
});

describe('Auth', () => {
  it('1. Регистрация нового пользователя (201)', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'user@test.com', password: '123456' });
    if (res.statusCode !== 201) {
      console.log('ОШИБКА РЕГИСТРАЦИИ:', res.body);
    }
    expect(res.statusCode).toBe(201);
    expect(res.body.email).toBe('user@test.com');
  });

  it('2. Ошибка при повторной регистрации (409)', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'user@test.com', password: '123456' });
    expect(res.statusCode).toBe(409);
  });

  it('3. Логин и получение токенов (200)', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'user@test.com', password: '123456' });
    if (res.statusCode !== 200) {
      console.log('ОШИБКА ЛОГИНА:', res.body);
    }
    expect(res.statusCode).toBe(200);
    expect(res.body.accessToken).toBeDefined();
    expect(res.body.refreshToken).toBeDefined();
    userToken = res.body.accessToken;
  });

  it('4. Логин с неверным паролем (401)', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'user@test.com', password: 'wrong' });
    expect(res.statusCode).toBe(401);
  });

  it('5. Обновление access-токена через refresh (200)', async () => {
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'user@test.com', password: '123456' });
    const res = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken: loginRes.body.refreshToken });
    expect(res.statusCode).toBe(200);
    expect(res.body.accessToken).toBeDefined();
  });
});

describe('Books CRUD и права доступа', () => {
  it('6. Создание книги без токена (401)', async () => {
    const res = await request(app)
      .post('/api/books')
      .send({ title: 'Test', author: 'Author' });
    expect(res.statusCode).toBe(401);
  });

  it('7. Создание книги с токеном (201)', async () => {
    const res = await request(app)
      .post('/api/books')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ title: 'Чистый код', author: 'Роберт Мартин', genre: 'IT' });
    if (res.statusCode !== 201) {
      console.log('ОШИБКА СОЗДАНИЯ КНИГИ:', res.body);
    }
    expect(res.statusCode).toBe(201);
    bookId = res.body.id;
  });

  it('8. Фильтрация и пагинация в списке книг (200)', async () => {
  const res = await request(app)
    .get('/api/books?page=1&limit=5&search=Чистый');
  expect(res.statusCode).toBe(200);
  expect(res.body.data).toBeInstanceOf(Array);
  expect(res.body.page).toBe(1);
});

  it('9. Другой пользователь не может удалить чужую книгу (403)', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ email: 'other@test.com', password: '123456' });
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'other@test.com', password: '123456' });
    const otherToken = loginRes.body.accessToken;

    const res = await request(app)
      .delete(`/api/books/${bookId}`)
      .set('Authorization', `Bearer ${otherToken}`);
    expect(res.statusCode).toBe(403);
  });

  it('10. Владелец может удалить свою книгу (204)', async () => {
    const res = await request(app)
      .delete(`/api/books/${bookId}`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.statusCode).toBe(204);
  });
});

afterAll(async () => {
  await db.close();
});