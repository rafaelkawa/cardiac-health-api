const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('../docs/swagger');

const authRoutes   = require('./routes/authRoutes');
const healthRoutes = require('./routes/healthRoutes');
const reportRoutes = require('./routes/reportRoutes');

const app = express();
app.use(express.json());

// Documentação interativa
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customSiteTitle: 'Cardiac Health API',
}));

// Rotas da API
app.use('/api/auth',    authRoutes);
app.use('/api/health',  healthRoutes);
app.use('/api/reports', reportRoutes);

// Rota raiz
app.get('/', (req, res) => {
  res.json({
    message: 'Cardiac Health API está rodando!',
    docs: 'http://localhost:3000/api-docs',
    version: '1.0.0',
  });
});

// Handler global de erro
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Erro interno do servidor' });
});

module.exports = app;
