const express = require('express');
const router = express.Router();
const { create, getAll, getOne, update, remove } = require('../controllers/healthController');
const auth = require('../middlewares/authMiddleware');

// Todas as rotas de saúde exigem autenticação
router.use(auth);

/**
 * @swagger
 * tags:
 *   name: Health
 *   description: Registros de saúde cardíaca
 */

/**
 * @swagger
 * /api/health:
 *   post:
 *     summary: Cria um novo registro de saúde
 *     tags: [Health]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               bloodPressureSys:  { type: integer, example: 120, description: "Pressão sistólica (mmHg)" }
 *               bloodPressureDia:  { type: integer, example: 80,  description: "Pressão diastólica (mmHg)" }
 *               heartRate:         { type: integer, example: 72,  description: "Frequência cardíaca (bpm)" }
 *               oxygenLevel:       { type: number,  example: 98,  description: "Oxigenação SpO2 (%)" }
 *               weight:            { type: number,  example: 75.5,description: "Peso corporal (kg)" }
 *               shortnessOfBreath: { type: boolean, example: false }
 *               chestPain:         { type: boolean, example: false }
 *               dizziness:         { type: boolean, example: false }
 *               notes:             { type: string,  example: "Após caminhada de 30min" }
 *               recordedAt:        { type: string,  format: date-time }
 *     responses:
 *       201:
 *         description: Registro criado
 *       400:
 *         description: Dados inválidos
 *       401:
 *         description: Não autorizado
 */
router.post('/', create);

/**
 * @swagger
 * /api/health:
 *   get:
 *     summary: Lista todos os registros do usuário
 *     tags: [Health]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema: { type: string, format: date }
 *         description: Filtrar a partir desta data
 *       - in: query
 *         name: endDate
 *         schema: { type: string, format: date }
 *         description: Filtrar até esta data
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *         description: Número máximo de registros (padrão 100)
 *     responses:
 *       200:
 *         description: Lista de registros
 */
router.get('/', getAll);

/**
 * @swagger
 * /api/health/{id}:
 *   get:
 *     summary: Busca um registro específico
 *     tags: [Health]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Registro encontrado
 *       404:
 *         description: Registro não encontrado
 */
router.get('/:id', getOne);

/**
 * @swagger
 * /api/health/{id}:
 *   put:
 *     summary: Atualiza um registro
 *     tags: [Health]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Registro atualizado
 *       404:
 *         description: Não encontrado
 */
router.put('/:id', update);

/**
 * @swagger
 * /api/health/{id}:
 *   delete:
 *     summary: Remove um registro
 *     tags: [Health]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Registro removido
 *       404:
 *         description: Não encontrado
 */
router.delete('/:id', remove);

module.exports = router;
