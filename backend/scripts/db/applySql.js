require('dotenv').config();

const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

function requiredEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Variável de ambiente ausente: ${name}`);
  return value;
}

function buildClientConfig() {
  const databaseUrl = process.env.DATABASE_URL;
  const ssl = String(process.env.DB_SSL || 'false').toLowerCase() === 'true';

  if (databaseUrl) {
    return {
      connectionString: databaseUrl,
      ssl: ssl ? { rejectUnauthorized: false } : undefined
    };
  }

  return {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 5432),
    database: process.env.DB_NAME || 'farmacia',
    user: process.env.DB_USER || requiredEnv('DB_USER'),
    password: process.env.DB_PASSWORD || requiredEnv('DB_PASSWORD'),
    ssl: ssl ? { rejectUnauthorized: false } : undefined
  };
}

async function main() {
  const inputPath = process.argv[2];
  if (!inputPath) {
    console.error('Uso: node scripts/db/applySql.js <caminho/para/arquivo.sql>');
    process.exit(1);
  }

  const sqlPath = path.resolve(process.cwd(), inputPath);
  const sql = fs.readFileSync(sqlPath, 'utf8');

  const client = new Client(buildClientConfig());

  try {
    await client.connect();
    await client.query('BEGIN');
    await client.query(sql);
    await client.query('COMMIT');
    console.log(`OK: aplicado ${path.basename(sqlPath)}`);
  } catch (err) {
    try {
      await client.query('ROLLBACK');
    } catch {
      // ignore
    }
    console.error('Falha ao aplicar SQL:', err.message);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
}

main();
