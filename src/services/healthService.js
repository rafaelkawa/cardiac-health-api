const { HealthRecord } = require('../models');
const { Op } = require('sequelize');

const createRecord = async (userId, data) => {
  const { bloodPressureSys, bloodPressureDia, heartRate, oxygenLevel, weight,
          shortnessOfBreath, chestPain, dizziness, notes, recordedAt } = data;

  // Validações de faixa
  if (heartRate !== undefined && (heartRate < 20 || heartRate > 300)) {
    throw new Error('Frequência cardíaca inválida (20-300 bpm)');
  }
  if (oxygenLevel !== undefined && (oxygenLevel < 50 || oxygenLevel > 100)) {
    throw new Error('Nível de oxigenação inválido (50-100%)');
  }
  if (bloodPressureSys !== undefined && (bloodPressureSys < 50 || bloodPressureSys > 300)) {
    throw new Error('Pressão sistólica inválida (50-300 mmHg)');
  }

  return HealthRecord.create({
    userId, bloodPressureSys, bloodPressureDia, heartRate,
    oxygenLevel, weight, shortnessOfBreath, chestPain, dizziness, notes,
    recordedAt: recordedAt || new Date(),
  });
};

const getRecords = async (userId, filters = {}) => {
  const where = { userId };

  if (filters.startDate || filters.endDate) {
    where.recordedAt = {};
    if (filters.startDate) where.recordedAt[Op.gte] = new Date(filters.startDate);
    if (filters.endDate)   where.recordedAt[Op.lte] = new Date(filters.endDate);
  }

  return HealthRecord.findAll({
    where,
    order: [['recordedAt', 'DESC']],
    limit: filters.limit ? parseInt(filters.limit) : 100,
  });
};

const getRecordById = async (id, userId) => {
  const record = await HealthRecord.findOne({ where: { id, userId } });
  if (!record) throw new Error('Registro não encontrado');
  return record;
};

const updateRecord = async (id, userId, data) => {
  const record = await getRecordById(id, userId);
  const updated = await record.update(data);
  return updated;
};

const deleteRecord = async (id, userId) => {
  const record = await getRecordById(id, userId);
  await record.destroy();
  return { message: 'Registro removido com sucesso' };
};

module.exports = { createRecord, getRecords, getRecordById, updateRecord, deleteRecord };
