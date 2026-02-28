const { Sequelize } = require('sequelize');
const { env } = require('./env');

function buildOptions() {
  const options = {
    dialect: 'postgres',
    logging: false
  };

  if (env.DB_SSL) {
    options.dialectOptions = {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    };
  }

  return options;
}

const sequelize = env.DATABASE_URL
  ? new Sequelize(env.DATABASE_URL, buildOptions())
  : new Sequelize(env.DB_NAME, env.DB_USER, env.DB_PASSWORD, {
      host: env.DB_HOST,
      port: env.DB_PORT,
      ...buildOptions()
    });

module.exports = { sequelize };
