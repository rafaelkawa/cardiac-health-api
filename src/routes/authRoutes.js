const express = require('express');
const router = express.Router();
const { register, login, getProfile } = require('../controllers/authController');
const auth = require('../middlewares/authMiddleware');

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Autenticação e gerenciamento de conta
 */

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Cria uma nova conta
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, lastName, email, password]
 *             properties:
 *               name:      { type: string, example: João }
 *               lastName:  { type: string, example: Silva }
 *               email:     { type: string, example: joao@email.com }
 *               phone:     { type: string, example: "11999999999" }
 *               password:  { type: string, example: "senha123" }
 *               birthDate: { type: string, format: date, example: "1990-05-20" }
 *               gender:    { type: string, enum: [M, F, Outro] }
 *               country:   { type: string, example: Brasil }
 *     responses:
 *       201:
 *         description: Conta criada com sucesso
 *       400:
 *         description: Dados inválidos ou e-mail já cadastrado
 */
router.post('/register', register);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Realiza login
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:    { type: string, example: joao@email.com }
 *               password: { type: string, example: "senha123" }
 *     responses:
 *       200:
 *         description: Login realizado, retorna token JWT
 *       401:
 *         description: Credenciais inválidas
 */
router.post('/login', login);

/**
 * @swagger
 * /api/auth/profile:
 *   get:
 *     summary: Retorna perfil do usuário logado
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dados do perfil
 *       401:
 *         description: Não autorizado
 */
router.get('/profile', auth, getProfile);

module.exports = router;
