# Redução dos Custos em Farmácias com AWS

Projeto full stack para ajudar farmácias a monitorar e reduzir custos operacionais, com:

- **Backend**: Node.js + Express + PostgreSQL (RDS na AWS), autenticação (login/senha), relatórios e upload de documentos no S3.
- **Frontend**: React (Vite) com tela de login, dashboard, alertas e formulários.
- **Scripts**: SQL para criação/população inicial.

## Estrutura

```
backend/
frontend/
scripts/sql/
docker-compose.yml
```

## Requisitos

- Node.js 18+ (recomendado 20+)
- Docker Desktop (Windows/macOS) ou Docker Engine (Linux), para PostgreSQL local via `docker compose`

> Alternativa: você pode usar um PostgreSQL instalado localmente e apontar as variáveis `DB_*` em `backend/.env`.

## Rodando localmente

### 1) Banco de dados (PostgreSQL)

#### Opção A — com Docker (recomendado)

Suba o Postgres:

```bash
docker compose up -d
```

Abra o Adminer em `http://localhost:8080`:

- Sistema: `PostgreSQL`
- Servidor: `db` (se acessar dentro do compose) ou `localhost` (host)
- Usuário: `farmacia`
- Senha: `farmacia`
- Base: `farmacia`

Crie as tabelas e dados iniciais:

```bash
docker compose exec -T db psql -U farmacia -d farmacia < scripts/sql/schema.sql
docker compose exec -T db psql -U farmacia -d farmacia < scripts/sql/seed.sql
```

No **Windows (PowerShell)**, o redirecionamento `<` pode falhar. Use:

```powershell
Get-Content scripts/sql/schema.sql | docker compose exec -T db psql -U farmacia -d farmacia
Get-Content scripts/sql/seed.sql   | docker compose exec -T db psql -U farmacia -d farmacia
```

#### Opção B — PostgreSQL instalado localmente (sem Docker)

1. Garanta que exista o usuário/banco `farmacia` com senha `farmacia` (ou use seus próprios valores no `backend/.env`).
2. Se você usa pgAdmin, pode executar o script de bootstrap em uma conexão de superusuário:

- Arquivo: `scripts/sql/bootstrap_local_postgres.sql`

3. Depois execute:

- `scripts/sql/schema.sql`
- `scripts/sql/seed.sql`

> Se você preferir apontar para um banco já existente, configure `DATABASE_URL` em `backend/.env`.

#### Aplicar schema/seed sem `psql` (recomendado no Windows)

Se você não tem o `psql` instalado (cliente do PostgreSQL), use os scripts npm do backend:

```bash
cd backend
cp .env.example .env
# ajuste DB_* ou DATABASE_URL no .env
npm install
npm run db:schema
npm run db:seed
```

### 2) Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

API em `http://localhost:3001`.

Login padrão (se você rodar o seed):

- usuário: `admin`
- senha: `admin123`

### 3) Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

App em `http://localhost:5173` (ou outra porta, ex.: `5174`, se `5173` estiver ocupada).

> Se o Vite subir em outra porta, garanta que o backend permita essa origem em `CORS_ORIGIN` (ver `backend/.env.example`).

## Deploy na AWS (visão geral)

### Serviços AWS usados

- **Amazon RDS (PostgreSQL)**: banco relacional do sistema
- **Amazon S3**: armazenamento de documentos (compra/venda)
- **Backend**: Elastic Beanstalk (opção principal) *ou* AWS Lambda (opção alternativa)
- **Frontend**: AWS Amplify (opção principal) *ou* S3 + CloudFront

### Backend no Elastic Beanstalk (sugestão)

1. Crie um bucket no S3 (ex: `farmacia-documentos-prod`).
2. Crie um RDS PostgreSQL e guarde endpoint/usuário/senha.
3. Crie um usuário/role IAM com permissão de `s3:PutObject`, `s3:GetObject` no bucket.
4. No Elastic Beanstalk (plataforma Node.js), configure variáveis de ambiente conforme `backend/.env.example`.
5. Faça deploy do diretório `backend/`.

### Frontend no Amplify

1. Conecte o repositório no Amplify.
2. Defina a variável `VITE_API_URL` apontando para a URL do backend.
3. Build command: `npm ci && npm run build`.
4. Output directory: `dist`.

## Links Figma (template simples)

- Dashboard (placeholder): https://www.figma.com/file/SEU_LINK_AQUI
- Componentes (placeholder): https://www.figma.com/file/SEU_LINK_AQUI_2

> Troque pelos links reais do seu arquivo no Figma.
