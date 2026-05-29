const reportService = require('../services/reportService');

const getSummary = async (req, res) => {
  try {
    const days = req.query.days ? parseInt(req.query.days) : 30;
    const report = await reportService.getSummary(req.user.id, days);
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getChartData = async (req, res) => {
  try {
    const { metric } = req.params;
    const days = req.query.days ? parseInt(req.query.days) : 30;
    const data = await reportService.getChartData(req.user.id, metric, days);
    res.json(data);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

module.exports = { getSummary, getChartData };
