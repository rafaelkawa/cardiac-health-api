// tests/unit/healthService.test.js
// Testes unitários da lógica de saúde, com banco mockado

jest.mock('../../src/models', () => ({
  HealthRecord: {
    create:  jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
  },
}));

const { HealthRecord } = require('../../src/models');
const healthService = require('../../src/services/healthService');

describe('healthService - createRecord', () => {
  beforeEach(() => jest.clearAllMocks());

  test('deve lançar erro para frequência cardíaca fora do intervalo', async () => {
    await expect(healthService.createRecord(1, { heartRate: 5 }))
      .rejects.toThrow('Frequência cardíaca inválida');
  });

  test('deve lançar erro para oxigenação fora do intervalo', async () => {
    await expect(healthService.createRecord(1, { oxygenLevel: 30 }))
      .rejects.toThrow('Nível de oxigenação inválido');
  });

  test('deve lançar erro para pressão sistólica fora do intervalo', async () => {
    await expect(healthService.createRecord(1, { bloodPressureSys: 10 }))
      .rejects.toThrow('Pressão sistólica inválida');
  });

  test('deve criar registro com dados válidos', async () => {
    HealthRecord.create.mockResolvedValue({ id: 1, userId: 1, heartRate: 72 });
    const result = await healthService.createRecord(1, { heartRate: 72 });
    expect(HealthRecord.create).toHaveBeenCalledTimes(1);
    expect(result).toHaveProperty('heartRate', 72);
  });
});

describe('healthService - getRecordById', () => {
  beforeEach(() => jest.clearAllMocks());

  test('deve lançar erro se registro não pertence ao usuário', async () => {
    HealthRecord.findOne.mockResolvedValue(null);
    await expect(healthService.getRecordById(99, 1))
      .rejects.toThrow('Registro não encontrado');
  });

  test('deve retornar o registro se pertence ao usuário', async () => {
    HealthRecord.findOne.mockResolvedValue({ id: 1, userId: 1, heartRate: 72 });
    const result = await healthService.getRecordById(1, 1);
    expect(result).toHaveProperty('id', 1);
  });
});
