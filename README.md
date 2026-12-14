# Emitir Alvará

FACET-SNP-310 – Trabalho Final (2026.2)

## Integrantes

- Lucas da Rosa – @lucasrveni

## Tema, entidades e funcionalidades

Sistema para uma prefeitura controlar os alvarás que emite (funcionamento, construção, reforma, sanitário, eventos, publicidade...).

O projeto tem duas partes:

- `frontend/`: Vue 3 + Vite, Vue Router, Pinia, Vuetify, vee-validate e Axios
- `backend/`: Node.js + Express, MySQL (mysql2/promise), JWT (jsonwebtoken) e bcrypt

### Entidades

**tipos_alvara** (secundária)

| Campo | Tipo |
|---|---|
| id | INT (PK) |
| nome | VARCHAR(60) |
| descricao | VARCHAR(255) |
| validade_meses | INT |

**alvaras** (principal, cada alvará pertence a um tipo)

| Campo | Tipo | Componente no formulário |
|---|---|---|
| id | INT (PK) | |
| requerente | VARCHAR(100) | `v-text-field` |
| documento (CPF/CNPJ) | VARCHAR(18) | `v-text-field` |
| tipo_id | INT (FK → tipos_alvara) | `v-select` carregado da API |
| valor_taxa | DECIMAL(10,2) | `v-text-field` (number) |
| data_emissao | DATE | `v-text-field` (date) |
| ativo | BOOLEAN | `v-switch` |
| cep, logradouro, bairro | VARCHAR | `v-text-field` |
| uf, municipio | VARCHAR | `v-autocomplete` |

Também tem a tabela **usuarios** (nome, e-mail e hash da senha) usada no login.

### Funcionalidades

- Tela de login. Sem estar logado, qualquer tela privada (mesmo digitando a URL) volta para o login.
- O token fica salvo no `localStorage`, então depois de dar F5 o usuário continua logado enquanto o token for válido (1h). Se a API responder 401/403, a sessão é encerrada e volta para o login.
- Barra superior mostra quem está logado e o botão Sair.
- **Gerenciar alvarás** (`/alvaras`): `v-data-table` com os dados da API, cadastro e edição em diálogo (validação com vee-validate), confirmação antes de excluir e snackbar de sucesso/erro. Filtros por requerente/CPF, tipo e situação, que são enviados para a API.
- **Consultar alvarás** (`/consulta`): cards com os alvarás e mais filtros (tipo, estado, situação, faixa de valor e período de emissão), todos enviados como query string.
- **Tipos de alvará** (`/tipos`): CRUD completo dos tipos, com busca por nome. Não deixa excluir um tipo que ainda tem alvará.
- **APIs públicas**: [ViaCEP](https://viacep.com.br) preenche o endereço pelo CEP e o [IBGE](https://servicodados.ibge.gov.br/api/docs/localidades) carrega estados e municípios. As duas mostram carregamento e avisam quando dá erro.

## Autenticação

Opção A (JWT próprio).

- `POST /login` confere o e-mail e a senha na tabela `usuarios`. A senha é guardada com hash do bcrypt.
- O token é gerado com o `JWT_SECRET` do `.env` e expira em 1h (`JWT_EXPIRES_IN`).
- O middleware `backend/middlewares/verifyToken.js` é aplicado em todas as rotas de `/tipos` e `/alvaras`. Sem token, com cabeçalho mal formado, token inválido ou expirado a resposta é 401.

Usuário de teste (fictício), já criado pelo `schema.sql`:

- E-mail: `admin@prefeitura.com`
- Senha: `123456`

Para criar outro usuário:

```bash
curl -X POST http://localhost:3000/usuarios \
  -H "Content-Type: application/json" \
  -d '{"nome":"Maria Souza","email":"maria@teste.com","senha":"abc123"}'
```

## Como executar

Precisa ter Node.js (versão 20 ou mais nova) e MySQL instalados.

1. Banco: `mysql -u USUARIO -p < backend/schema.sql`
2. Back-end: `cd backend && cp .env.example .env && npm install && npm run dev`
3. Front-end: `cd frontend && cp .env.example .env && npm install && npm run dev`

No `backend/.env` é preciso colocar o usuário e a senha do MySQL (`DB_USER` e `DB_PASSWORD`) e trocar o `JWT_SECRET`.

A API roda em http://localhost:3000 e o front em http://localhost:5173.

## Rotas da API

| Método | Caminho | Filtros (query string) | Token? |
|---|---|---|---|
| GET | `/` | | não |
| POST | `/login` | | não |
| POST | `/usuarios` | | não |
| GET | `/tipos` | `nome` | sim |
| GET | `/tipos/:id` | | sim |
| POST | `/tipos` | | sim |
| PUT | `/tipos/:id` | | sim |
| DELETE | `/tipos/:id` | | sim |
| GET | `/alvaras` | `requerente`, `tipoId`, `uf`, `ativo`, `dataInicio`, `dataFim`, `valorMin`, `valorMax` | sim |
| GET | `/alvaras/:id` | | sim |
| POST | `/alvaras` | | sim |
| PUT | `/alvaras/:id` | | sim |
| DELETE | `/alvaras/:id` | | sim |

Os filtros podem ser combinados, por exemplo: `GET /alvaras?requerente=padaria&tipoId=1&ativo=true`.

Exemplo de corpo para cadastrar um alvará:

```json
{
  "requerente": "Padaria Trigo Bom Ltda",
  "documento": "12.345.678/0001-90",
  "tipoId": 1,
  "valorTaxa": 350,
  "dataEmissao": "2026-03-12",
  "ativo": true,
  "cep": "78550-100",
  "logradouro": "Rua das Hortências",
  "bairro": "Setor Comercial",
  "uf": "MT",
  "municipio": "Sinop"
}
```

## Estrutura

```
backend/
├── server.js            sobe o servidor
├── index.js             app do Express (cors, json e rotas)
├── schema.sql           cria o banco, as tabelas e dados de exemplo
├── db/mysql.js          pool de conexões
├── middlewares/         verifyToken
├── routes/              authRoutes, tiposRoutes, alvarasRoutes
└── controllers/         authController, tiposController, alvarasController

frontend/src/
├── components/          menu, formulários, card, filtros e diálogo de confirmação
├── services/            api (axios com token), alvaras, tipos, localidades (ViaCEP/IBGE)
├── stores/auth.ts       store do Pinia com login e logout
├── router/              rotas e beforeEach
├── views/               Login, Início, Alvarás, Consulta e Tipos
└── types/               tipos do TypeScript
```
