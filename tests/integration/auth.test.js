// tests/integration/auth.test.js
// Testes de integração: testam os endpoints HTTP de ponta a ponta com banco mockado

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_secret';

const request = require('supertest');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const store = require('../__mocks__/mockStore');

jest.mock('../../src/models', () => {
  const mockStore = require('../__mocks__/mockStore');
  return {
    sequelize: { sync: jest.fn().mockResolvedValue(true), close: jest.fn().mockResolvedValue(true) },
    User: {
      findOne: jest.fn(({ where }) => {
        const u = mockStore.users.find(u => u.email === where.email);
        return Promise.resolve(u ? { ...u, toJSON: () => ({ ...u }) } : null);
      }),
      findByPk: jest.fn((id) => {
        const u = mockStore.users.find(u => u.id === id);
        if (!u) return Promise.resolve(null);
        const { password, ...rest } = u;
        return Promise.resolve(rest);
      }),
      create: jest.fn((data) => {
        const user = { ...data, id: mockStore.nextUserId++ };
        mockStore.users.push(user);
        return Promise.resolve({ ...user, toJSON: () => ({ ...user }) });
      }),
    },
    HealthRecord: {
      create: jest.fn(),
      findAll: jest.fn(),
      findOne: jest.fn(),
    },
  };
});

const app = require('../../src/app');

beforeEach(() => store.reset());

describe('POST /api/auth/register', () => {
  test('deve retornar 201 ao criar conta com dados válidos', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Maria', lastName: 'Souza', email: 'maria@test.com',
      password: 'senha123', phone: '11999990000',
      birthDate: '1995-03-15', gender: 'F', country: 'Brasil',
    });
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('user');
    expect(res.body.user).not.toHaveProperty('password');
  });

  test('deve retornar 400 ao tentar registrar e-mail duplicado', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Pedro', lastName: 'Lima', email: 'dup@test.com', password: 'senha123',
    });
    const res = await request(app).post('/api/auth/register').send({
      name: 'Pedro', lastName: 'Lima', email: 'dup@test.com', password: 'senha123',
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/já cadastrado/i);
  });

  test('deve retornar 400 com campos obrigatórios faltando', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: 'x@x.com' });
    expect(res.status).toBe(400);
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    const hashedPwd = await bcrypt.hash('senha123', 10);
    store.users.push({ id: store.nextUserId++, name: 'Login', lastName: 'Test', email: 'login@test.com', password: hashedPwd });
  });

  test('deve retornar token ao fazer login com credenciais corretas', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'login@test.com', password: 'senha123',
    });
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user).not.toHaveProperty('password');
  });

  test('deve retornar 401 com senha errada', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'login@test.com', password: 'errada',
    });
    expect(res.status).toBe(401);
  });

  test('deve retornar 401 com e-mail inexistente', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'naoexiste@test.com', password: 'senha123',
    });
    expect(res.status).toBe(401);
  });
});

describe('GET /api/auth/profile', () => {
  let token;
  beforeEach(async () => {
    const hashed = await bcrypt.hash('senha123', 10);
    const userId = store.nextUserId++;
    store.users.push({ id: userId, name: 'Profile', lastName: 'Test', email: 'profile@test.com', password: hashed });
    token = jwt.sign({ id: userId }, process.env.JWT_SECRET);
  });

  test('deve retornar perfil com token válido', async () => {
    const res = await request(app).get('/api/auth/profile')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('email', 'profile@test.com');
  });

  test('deve retornar 401 sem token', async () => {
    const res = await request(app).get('/api/auth/profile');
    expect(res.status).toBe(401);
  });
});
