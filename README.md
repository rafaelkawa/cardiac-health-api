# Cardiac Health API

Sistema de Acompanhamento de Saúde Cardíaca — Back-End REST API

---

## Como executar

```bash
# 1. Instalar dependências
npm install

# 2. Criar arquivo de variáveis de ambiente
echo "PORT=3000\nJWT_SECRET=cardiac_secret_2024\nNODE_ENV=development" > .env

# 3. Rodar o servidor
npm run dev

# Servidor: http://localhost:3000
# Documentação (Swagger): http://localhost:3000/api-docs
```

---

## Endpoints da API

| Método | Rota                          | Auth | Descrição                        |
|--------|-------------------------------|------|----------------------------------|
| POST   | /api/auth/register            | ❌   | Criar conta                      |
| POST   | /api/auth/login               | ❌   | Login, retorna JWT               |
| GET    | /api/auth/profile             | ✅   | Ver perfil do usuário            |
| POST   | /api/health                   | ✅   | Registrar medição de saúde       |
| GET    | /api/health                   | ✅   | Listar todos os registros        |
| GET    | /api/health/:id               | ✅   | Buscar registro específico       |
| PUT    | /api/health/:id               | ✅   | Atualizar registro               |
| DELETE | /api/health/:id               | ✅   | Remover registro                 |
| GET    | /api/reports/summary          | ✅   | Relatório com médias e alertas   |
| GET    | /api/reports/chart/:metric    | ✅   | Dados de gráfico por métrica     |

**Métricas disponíveis para gráfico:** `heartRate`, `bloodPressureSys`, `bloodPressureDia`, `oxygenLevel`, `weight`

---

## Arquitetura

O projeto segue arquitetura em camadas (Layered Architecture):

```
Cliente HTTP
    ↓
Routes       → define os endpoints e aplica middlewares
    ↓
Controllers  → recebe a requisição, chama o service, devolve a resposta HTTP
    ↓
Services     → contém toda a lógica de negócio (validações, cálculos, regras)
    ↓
Models       → mapeamento das entidades para o banco de dados via Sequelize ORM
    ↓
SQLite (banco de dados)
```

### Por que essa separação?

- **Routes**: só sabe de HTTP (path, método, middlewares)
- **Controllers**: só sabe de req/res — traduz HTTP para chamadas de serviço
- **Services**: não sabe nada de HTTP — toda a lógica vive aqui, fácil de testar isoladamente
- **Models**: só sabe de banco de dados

---

## Modularização

```
src/
├── routes/        # Definição das rotas e documentação Swagger
│   ├── authRoutes.js
│   ├── healthRoutes.js
│   └── reportRoutes.js
├── controllers/   # Handlers HTTP — recebem req, retornam res
│   ├── authController.js
│   ├── healthController.js
│   └── reportController.js
├── services/      # Lógica de negócio pura
│   ├── authService.js      → registro, login, perfil
│   ├── healthService.js    → CRUD de registros de saúde com validações
│   └── reportService.js    → cálculo de médias, classificações, alertas de risco
├── models/        # Entidades do banco de dados (Sequelize)
│   ├── User.js
│   ├── HealthRecord.js
│   └── index.js            → inicializa conexão e associações
└── middlewares/
    └── authMiddleware.js   → verificação do token JWT
```

---

## Testes

```bash
# Todos os testes
npm test

# Somente testes unitários
npm run test:unit

# Somente testes de integração
npm run test:integration
```

### Diferença entre os testes

**Testes Unitários** (`tests/unit/`):
- Testam uma função/serviço de forma isolada
- O banco de dados é mockado com `jest.mock()`
- Rápidos, sem dependências externas
- Exemplo: verificar se `authService.register` lança erro para e-mail duplicado

**Testes de Integração** (`tests/integration/`):
- Testam a rota HTTP completa (do endpoint até o banco)
- Usam banco SQLite em memória (`:memory:`)
- Usam `supertest` para simular requisições HTTP reais
- Exemplo: fazer `POST /api/auth/register` e verificar o status HTTP e o corpo da resposta

---

## Tecnologias

| Tecnologia        | Uso                                |
|-------------------|------------------------------------|
| Node.js + Express | Servidor HTTP e roteamento         |
| Sequelize + SQLite| ORM e banco de dados               |
| bcryptjs          | Hash de senhas                     |
| jsonwebtoken      | Autenticação via JWT               |
| swagger-jsdoc     | Geração da documentação da API     |
| swagger-ui-express| Interface visual da documentação   |
| Jest              | Framework de testes                |
| Supertest         | Testes de integração HTTP          |

---

## Variáveis de ambiente (.env)

```
PORT=3000
JWT_SECRET=sua_chave_secreta_aqui
NODE_ENV=development
```
