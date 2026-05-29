const express = require('express');
const router = express.Router();
const { getSummary, getChartData } = require('../controllers/reportController');
const auth = require('../middlewares/authMiddleware');

router.use(auth);

/**
 * @swagger
 * tags:
 *   name: Reports
 *   description: Relatórios e análises de saúde cardíaca
 */

/**
 * @swagger
 * /api/reports/summary:
 *   get:
 *     summary: Relatório geral com médias, classificações e alertas de risco
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: days
 *         schema: { type: integer, default: 30 }
 *         description: Período em dias para o relatório (padrão 30)
 *     responses:
 *       200:
 *         description: Relatório com médias, classificação e timeline
 */
router.get('/summary', getSummary);

/**
 * @swagger
 * /api/reports/chart/{metric}:
 *   get:
 *     summary: Dados para gráfico de uma métrica específica
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: metric
 *         required: true
 *         schema:
 *           type: string
 *           enum: [heartRate, bloodPressureSys, bloodPressureDia, oxygenLevel, weight]
 *         description: Qual métrica plotar no gráfico
 *       - in: query
 *         name: days
 *         schema: { type: integer, default: 30 }
 *     responses:
 *       200:
 *         description: Array de {date, value} para montar gráfico
 *       400:
 *         description: Métrica inválida
 */
router.get('/chart/:metric', getChartData);

module.exports = router;
