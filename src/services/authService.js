const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

const register = async (userData) => {
  const { name, lastName, email, phone, password, birthDate, gender, country } = userData;

  if (!name || !lastName || !email || !password) {
    throw new Error('Campos obrigatórios: nome, sobrenome, e-mail e senha');
  }
  if (password.length < 6) {
    throw new Error('A senha deve ter pelo menos 6 caracteres');
  }

  const existing = await User.findOne({ where: { email } });
  if (existing) throw new Error('E-mail já cadastrado');

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({ name, lastName, email, phone, password: hashed, birthDate, gender, country });

  const { password: _, ...userWithoutPassword } = user.toJSON();
  return userWithoutPassword;
};

const login = async (email, password) => {
  if (!email || !password) throw new Error('E-mail e senha são obrigatórios');

  const user = await User.findOne({ where: { email } });
  if (!user) throw new Error('Credenciais inválidas');

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) throw new Error('Credenciais inválidas');

  const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });

  const { password: _, ...userWithoutPassword } = user.toJSON();
  return { token, user: userWithoutPassword };
};

const getProfile = async (userId) => {
  const user = await User.findByPk(userId, { attributes: { exclude: ['password'] } });
  if (!user) throw new Error('Usuário não encontrado');
  return user;
};

module.exports = { register, login, getProfile };
