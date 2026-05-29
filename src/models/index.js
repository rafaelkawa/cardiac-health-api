const { Sequelize } = require('sequelize');
const path = require('path');

const isTest = process.env.NODE_ENV === 'test';

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: isTest ? ':memory:' : path.join(__dirname, '../../database.sqlite'),
  logging: false,
});

const User = require('./User')(sequelize);
const HealthRecord = require('./HealthRecord')(sequelize);

User.hasMany(HealthRecord, { foreignKey: 'userId', onDelete: 'CASCADE' });
HealthRecord.belongsTo(User, { foreignKey: 'userId' });

module.exports = { sequelize, User, HealthRecord };
