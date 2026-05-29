// tests/integration/health.test.js
// Testes de integração: endpoints de saúde cardíaca e relatórios

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_secret';

const request = require('supertest');
const jwt = require('jsonwebtoken');
const store = require('../__mocks__/mockStore');

jest.mock('../../src/models', () => {
  const mockStore = require('../__mocks__/mockStore');
  return {
    sequelize: { sync: jest.fn().mockResolvedValue(true), close: jest.fn().mockResolvedValue(true) },
    User: {
      findOne: jest.fn(),
      findByPk: jest.fn(),
      create: jest.fn(),
    },
    HealthRecord: {
      create: jest.fn((data) => {
        const r = { ...data, id: mockStore.nextRecordId++, recordedAt: new Date() };
        mockStore.records.push(r);
        return Promise.resolve(r);
      }),
      findAll: jest.fn(({ where }) => {
        return Promise.resolve(mockStore.records.filter(r => r.userId === where.userId));
      }),
      findOne: jest.fn(({ where }) => {
        const r = mockStore.records.find(r => r.id == where.id && r.userId === where.userId);
        if (!r) return Promise.resolve(null);
        return Promise.resolve({
          ...r,
          update: jest.fn(async (d) => { Object.assign(r, d); return r; }),
          destroy: jest.fn(async () => {
            const i = mockStore.records.findIndex(x => x.id === r.id);
            if (i > -1) mockStore.records.splice(i, 1);
          }),
        });
      }),
    },
  };
});

const app = require('../../src/app');
const userId = 42;
const token = jwt.sign({ id: userId }, process.env.JWT_SECRET);

beforeEach(() => store.reset());

describe('POST /api/health', () => {
  test('deve criar registro de saúde com dados válidos', async () => {
    const res = await request(app).post('/api/health')
      .set('Authorization', `Bearer ${token}`)
      .send({ bloodPressureSys: 120, bloodPressureDia: 80, heartRate: 72, oxygenLevel: 98, weight: 75 });
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id');
  });

  test('deve retornar 400 para frequência cardíaca inválida', async () => {
    const res = await request(app).post('/api/health')
      .set('Authorization', `Bearer ${token}`)
      .send({ heartRate: 5 });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/inválida/i);
  });

  test('deve retornar 401 sem token', async () => {
    const res = await request(app).post('/api/health').send({ heartRate: 72 });
    expect(res.status).toBe(401);
  });
});

describe('GET /api/health', () => {
  beforeEach(() => {
    store.records.push({ id: store.nextRecordId++, userId, heartRate: 72, recordedAt: new Date() });
  });

  test('deve listar registros do usuário autenticado', async () => {
    const res = await request(app).get('/api/health').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });
});

describe('GET /api/health/:id', () => {
  let recordId;
  beforeEach(() => {
    recordId = store.nextRecordId;
    store.records.push({ id: store.nextRecordId++, userId, heartRate: 72, recordedAt: new Date() });
  });

  test('deve buscar registro pelo id', async () => {
    const res = await request(app).get(`/api/health/${recordId}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('id', recordId);
  });

  test('deve retornar 404 para id inexistente', async () => {
    const res = await request(app).get('/api/health/99999').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(404);
  });
});

describe('PUT /api/health/:id', () => {
  let recordId;
  beforeEach(() => {
    recordId = store.nextRecordId;
    store.records.push({ id: store.nextRecordId++, userId, heartRate: 72, recordedAt: new Date() });
  });

  test('deve atualizar um registro existente', async () => {
    const res = await request(app).put(`/api/health/${recordId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ heartRate: 80, notes: 'Atualizado' });
    expect(res.status).toBe(200);
    expect(res.body.heartRate).toBe(80);
  });
});

describe('DELETE /api/health/:id', () => {
  test('deve remover registro existente', async () => {
    const idToDelete = store.nextRecordId;
    store.records.push({ id: store.nextRecordId++, userId, heartRate: 65, recordedAt: new Date() });
    const res = await request(app).delete(`/api/health/${idToDelete}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/removido/i);
  });
});

describe('GET /api/reports/summary', () => {
  beforeEach(() => {
    store.records.push({
      id: store.nextRecordId++, userId,
      heartRate: 72, oxygenLevel: 98, bloodPressureSys: 120, bloodPressureDia: 80,
      weight: 75, shortnessOfBreath: false, chestPain: false, dizziness: false,
      recordedAt: new Date(),
    });
  });

  test('deve retornar relatório com médias e classificações', async () => {
    const res = await request(app).get('/api/reports/summary').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('averages');
    expect(res.body).toHaveProperty('classification');
    expect(res.body).toHaveProperty('timeline');
    expect(res.body).toHaveProperty('risks');
  });

  test('deve aceitar parâmetro ?days=7', async () => {
    const res = await request(app).get('/api/reports/summary?days=7').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.period).toBe('7 dias');
  });
});

describe('GET /api/reports/chart/:metric', () => {
  beforeEach(() => {
    store.records.push({ id: store.nextRecordId++, userId, heartRate: 72, recordedAt: new Date() });
  });

  test('deve retornar dados de gráfico para heartRate', async () => {
    const res = await request(app).get('/api/reports/chart/heartRate').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('data');
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  test('deve retornar 400 para métrica inválida', async () => {
    const res = await request(app).get('/api/reports/chart/invalida').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(400);
  });
});
