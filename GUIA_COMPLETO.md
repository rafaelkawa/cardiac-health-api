# GUIA COMPLETO — Cardiac Health API
## Como rodar, testar e apresentar o trabalho

---

## 1. SETUP INICIAL (faça isso na sua máquina)

```bash
# Clone ou copie a pasta do projeto, então:
cd cardiac-health-api

# Instale as dependências (na sua máquina funciona normalmente)
npm install

# Crie o arquivo .env na raiz do projeto
echo "PORT=3000" > .env
echo "JWT_SECRET=cardiac_secret_2024" >> .env
echo "NODE_ENV=development" >> .env

# Rode o servidor
npm run dev
```

Você verá:
```
Banco de dados sincronizado.
Servidor rodando em http://localhost:3000
Documentação disponível em http://localhost:3000/api-docs
```

---

## 2. TESTAR COM POSTMAN / INSOMNIA

### Passo 1 — Criar conta
```
POST http://localhost:3000/api/auth/register
Content-Type: application/json

{
  "name": "João",
  "lastName": "Silva",
  "email": "joao@email.com",
  "phone": "11999990000",
  "password": "senha123",
  "birthDate": "1990-05-20",
  "gender": "M",
  "country": "Brasil"
}
```
✅ Resposta esperada: `201 Created` com os dados do usuário (sem senha)

---

### Passo 2 — Fazer login e pegar o token
```
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "joao@email.com",
  "password": "senha123"
}
```
✅ Resposta: `{ "token": "eyJhbGci...", "user": { ... } }`

> **COPIE o token retornado** — você vai precisar em todas as requisições seguintes.
> No Postman: vá em "Authorization" → Type: "Bearer Token" → cole o token.

---

### Passo 3 — Registrar medição de saúde
```
POST http://localhost:3000/api/health
Authorization: Bearer SEU_TOKEN_AQUI
Content-Type: application/json

{
  "bloodPressureSys": 120,
  "bloodPressureDia": 80,
  "heartRate": 72,
  "oxygenLevel": 98,
  "weight": 75.5,
  "shortnessOfBreath": false,
  "chestPain": false,
  "dizziness": false,
  "notes": "Medição da manhã, em repouso"
}
```
✅ Resposta: `201 Created` com o registro criado (guarde o `id`)

---

### Passo 4 — Listar todos os registros
```
GET http://localhost:3000/api/health
Authorization: Bearer SEU_TOKEN_AQUI
```
✅ Resposta: array com todos os registros do usuário

Filtros opcionais via query string:
```
GET /api/health?startDate=2024-01-01&endDate=2024-12-31&limit=10
```

---

### Passo 5 — Ver relatório de saúde
```
GET http://localhost:3000/api/reports/summary
Authorization: Bearer SEU_TOKEN_AQUI
```
Parâmetro opcional: `?days=7` (padrão: 30 dias)

✅ Resposta inclui:
- `averages` — médias de pressão, batimentos, oxigenação e peso
- `classification` — "Normal", "Hipertensão estágio 1", "Bradicardia", etc.
- `risks` — array de alertas automáticos (ex: "Pressão arterial elevada — consulte um médico")
- `symptomsCount` — quantas vezes cada sintoma foi registrado
- `timeline` — histórico completo para montar gráficos

---

### Passo 6 — Dados para gráfico de uma métrica
```
GET http://localhost:3000/api/reports/chart/heartRate
Authorization: Bearer SEU_TOKEN_AQUI
```

Métricas disponíveis:
- `heartRate` — frequência cardíaca
- `bloodPressureSys` — pressão sistólica
- `bloodPressureDia` — pressão diastólica
- `oxygenLevel` — oxigenação
- `weight` — peso

✅ Resposta: `{ "metric": "heartRate", "data": [{ "date": "...", "value": 72 }, ...] }`

---

### Outros endpoints

| Ação | Requisição |
|------|-----------|
| Ver um registro | `GET /api/health/1` + token |
| Editar registro | `PUT /api/health/1` + token + body com campos |
| Deletar registro | `DELETE /api/health/1` + token |
| Ver perfil | `GET /api/auth/profile` + token |

---

## 3. SWAGGER UI (documentação interativa)

Acesse no navegador:
```
http://localhost:3000/api-docs
```

Na interface do Swagger:
1. Faça login pelo endpoint `/api/auth/login` (clique em "Try it out")
2. Copie o token da resposta
3. Clique no botão **Authorize** (cadeado no topo direito)
4. Cole o token no campo (sem "Bearer", só o token)
5. Agora todos os endpoints protegidos funcionam direto pela interface

> **Na apresentação**: mostre o Swagger — isso impressiona muito e já cobre o requisito de documentação da API.

---

## 4. RODAR OS TESTES

```bash
# Todos os testes de uma vez
npm test

# Só testes unitários
npm run test:unit

# Só testes de integração
npm run test:integration
```

### O que você vai ver:
```
PASS tests/unit/authService.test.js
PASS tests/unit/healthService.test.js
PASS tests/integration/auth.test.js
PASS tests/integration/health.test.js

Test Suites: 4 passed, 4 total
Tests:       34 passed, 34 total
```

---

## 5. COMO EXPLICAR OS TESTES NA APRESENTAÇÃO

### Testes Unitários (`tests/unit/`)
> "Os testes unitários testam cada função de serviço de forma isolada. O banco de dados é substituído por um mock com `jest.mock()`, ou seja, a função é testada sem depender de nenhuma dependência externa. Por exemplo, no `authService.test.js` verificamos se o registro lança erro para e-mail duplicado, senha fraca, e campos faltando — sem nunca tocar no banco real."

### Testes de Integração (`tests/integration/`)
> "Os testes de integração testam o fluxo completo: a requisição HTTP entra pela rota, passa pelo controller, chama o service, e interage com o banco. Usamos `supertest` para simular requisições reais ao servidor. Por exemplo, o `auth.test.js` faz um POST para `/api/auth/register` e verifica o status HTTP, o corpo da resposta e se a senha foi omitida da resposta."

---

## 6. COMO EXPLICAR A ARQUITETURA NA APRESENTAÇÃO

```
Requisição HTTP
      ↓
   Routes        → só define paths e quais middlewares usar
      ↓
  Controllers    → recebe req/res, chama service, devolve resposta
      ↓
   Services      → toda a lógica de negócio fica aqui (validações, regras, cálculos)
      ↓
    Models       → define as tabelas e relacionamentos (Sequelize ORM)
      ↓
  SQLite DB      → arquivo local database.sqlite
```

**Por que essa separação importa?**
- "Se eu precisar trocar SQLite por PostgreSQL, só mudo os models — o resto não muda."
- "Se eu precisar trocar Express por Fastify, só mudo routes e controllers — os services continuam iguais."
- "Os services são testáveis de forma isolada porque não dependem de HTTP nem de banco diretamente."

---

## 7. ESTRUTURA DO PROJETO (para mostrar na apresentação)

```
cardiac-health-api/
├── src/
│   ├── routes/           # HTTP: paths, métodos, middleware de auth
│   │   ├── authRoutes.js
│   │   ├── healthRoutes.js
│   │   └── reportRoutes.js
│   ├── controllers/      # HTTP: recebe req → chama service → devolve res
│   │   ├── authController.js
│   │   ├── healthController.js
│   │   └── reportController.js
│   ├── services/         # Lógica de negócio pura (validações, cálculos, regras)
│   │   ├── authService.js      → registro, login, perfil
│   │   ├── healthService.js    → CRUD com validações de faixa
│   │   └── reportService.js    → médias, classificações, alertas de risco
│   ├── models/           # Banco de dados via Sequelize ORM
│   │   ├── User.js             → tabela de usuários
│   │   ├── HealthRecord.js     → tabela de registros de saúde
│   │   └── index.js            → conecta e define relacionamentos
│   └── middlewares/
│       └── authMiddleware.js   → valida o token JWT em rotas protegidas
├── tests/
│   ├── unit/             # Testes isolados com banco mockado
│   │   ├── authService.test.js
│   │   └── healthService.test.js
│   └── integration/      # Testes HTTP ponta a ponta
│       ├── auth.test.js
│       └── health.test.js
├── docs/
│   └── swagger.js        # Configuração do Swagger
├── server.js             # Ponto de entrada: sobe o banco e o servidor
└── README.md
```

---

## 8. CHECKLIST DA ENTREGA

- [x] Estrutura modular clara (routes / controllers / services / models)
- [x] Testes unitários (`npm run test:unit`)
- [x] Testes de integração (`npm run test:integration`)
- [x] Documentação da API com Swagger (`/api-docs`)
- [x] README com arquitetura e modularização
- [ ] Repositório no Git com histórico de commits
- [ ] Link da documentação (pode ser o Swagger local ou publicar no Render/Railway)

### Commits sugeridos para o Git:
```bash
git init
git add .
git commit -m "feat: estrutura inicial do projeto"

# Depois de cada feature:
git commit -m "feat: autenticação com JWT (register/login)"
git commit -m "feat: CRUD de registros de saúde cardíaca"
git commit -m "feat: relatórios e dados para gráficos"
git commit -m "test: testes unitários de authService e healthService"
git commit -m "test: testes de integração dos endpoints HTTP"
git commit -m "docs: documentação Swagger de todos os endpoints"
```
