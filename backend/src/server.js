const { createApp } = require('./app');
const { sequelize } = require('./shared/db');
const { env } = require('./shared/env');

async function start() {
  try {
    await sequelize.authenticate();
    const app = createApp();

    app.listen(env.PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`Backend rodando em http://localhost:${env.PORT}`);
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Falha ao iniciar o servidor:', err);
    process.exit(1);
  }
}

start();
