const dotenv = require('dotenv');

dotenv.config();

function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Variável de ambiente ausente: ${name}`);
  return value;
}

const env = {
  PORT: Number(process.env.PORT || 3001),

  DATABASE_URL: process.env.DATABASE_URL,
  DB_SSL: String(process.env.DB_SSL || 'false').toLowerCase() === 'true',

  DB_HOST: process.env.DB_HOST || 'localhost',
  DB_PORT: Number(process.env.DB_PORT || 5432),
  DB_NAME: process.env.DB_NAME || 'farmacia',
  DB_USER: process.env.DB_USER || 'farmacia',
  DB_PASSWORD: process.env.DB_PASSWORD || 'farmacia',

  JWT_SECRET: process.env.JWT_SECRET || required('JWT_SECRET'),
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '8h',

  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:5173',

  AWS_REGION: process.env.AWS_REGION,
  AWS_ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY_ID,
  AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY,
  S3_BUCKET: process.env.S3_BUCKET
};

module.exports = { env };
