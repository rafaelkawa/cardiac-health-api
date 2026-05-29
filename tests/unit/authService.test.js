// tests/unit/authService.test.js
// Testes unitários: testam a lógica de negócio isolada, mockando o banco de dados

process.env.JWT_SECRET = 'test_secret_unit';

const bcrypt = require('bcryptjs');

// Mock do módulo de models — impede acesso real ao banco
jest.mock('../../src/models', () => ({
  User: {
    findOne: jest.fn(),
    create:  jest.fn(),
    findByPk: jest.fn(),
  },
}));

const { User } = require('../../src/models');
const authService = require('../../src/services/authService');

describe('authService - register', () => {
  beforeEach(() => jest.clearAllMocks());

  test('deve lançar erro se campos obrigatórios estão ausentes', async () => {
    await expect(authService.register({ email: 'x@x.com' }))
      .rejects.toThrow('Campos obrigatórios');
  });

  test('deve lançar erro se senha tiver menos de 6 caracteres', async () => {
    await expect(authService.register({
      name: 'João', lastName: 'Silva', email: 'j@j.com', password: '123'
    })).rejects.toThrow('pelo menos 6 caracteres');
  });

  test('deve lançar erro se e-mail já estiver cadastrado', async () => {
    User.findOne.mockResolvedValue({ id: 1, email: 'joao@email.com' });

    await expect(authService.register({
      name: 'João', lastName: 'Silva', email: 'joao@email.com', password: 'senha123'
    })).rejects.toThrow('E-mail já cadastrado');
  });

  test('deve criar usuário com senha hasheada quando dados são válidos', async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue({
      toJSON: () => ({ id: 1, name: 'João', email: 'joao@email.com', password: 'hashed' })
    });

    const result = await authService.register({
      name: 'João', lastName: 'Silva', email: 'joao@email.com', password: 'senha123'
    });

    expect(User.create).toHaveBeenCalledTimes(1);
    expect(result).not.toHaveProperty('password'); // senha não deve ser retornada
  });
});

describe('authService - login', () => {
  beforeEach(() => jest.clearAllMocks());

  test('deve lançar erro se e-mail ou senha estão ausentes', async () => {
    await expect(authService.login('', '')).rejects.toThrow('obrigatórios');
  });

  test('deve lançar erro se usuário não for encontrado', async () => {
    User.findOne.mockResolvedValue(null);
    await expect(authService.login('nao@existe.com', 'senha123'))
      .rejects.toThrow('Credenciais inválidas');
  });

  test('deve lançar erro se senha estiver incorreta', async () => {
    User.findOne.mockResolvedValue({
      password: await bcrypt.hash('outrasenha', 10),
      toJSON: () => ({})
    });
    await expect(authService.login('joao@email.com', 'senhaerrada'))
      .rejects.toThrow('Credenciais inválidas');
  });

  test('deve retornar token e usuário (sem senha) com credenciais corretas', async () => {
    const hashed = await bcrypt.hash('senha123', 10);
    User.findOne.mockResolvedValue({
      id: 1, email: 'joao@email.com', password: hashed,
      toJSON: () => ({ id: 1, email: 'joao@email.com', password: hashed })
    });

    const result = await authService.login('joao@email.com', 'senha123');
    expect(result).toHaveProperty('token');
    expect(result.user).not.toHaveProperty('password');
  });
});
