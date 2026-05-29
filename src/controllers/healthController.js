const healthService = require('../services/healthService');

const create = async (req, res) => {
  try {
    const record = await healthService.createRecord(req.user.id, req.body);
    res.status(201).json(record);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const getAll = async (req, res) => {
  try {
    const records = await healthService.getRecords(req.user.id, req.query);
    res.json(records);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getOne = async (req, res) => {
  try {
    const record = await healthService.getRecordById(req.params.id, req.user.id);
    res.json(record);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
};

const update = async (req, res) => {
  try {
    const record = await healthService.updateRecord(req.params.id, req.user.id, req.body);
    res.json(record);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const result = await healthService.deleteRecord(req.params.id, req.user.id);
    res.json(result);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
};

module.exports = { create, getAll, getOne, update, remove };
