const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { randomUUID } = require('crypto');

const { env } = require('../shared/env');
const { sequelize } = require('../shared/db');
const { User } = require('../models/User');

async function login(req, res, next) {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ where: { username } });
    if (!user) return res.status(401).json({ error: 'Credenciais inválidas' });

    const ok = await bcrypt.compare(password, user.get('password_hash'));
    if (!ok) return res.status(401).json({ error: 'Credenciais inválidas' });

    const token = jwt.sign({ sub: user.get('id'), username }, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRES_IN
    });

    return res.json({ token });
  } catch (err) {
    return next(err);
  }
}

async function register(req, res, next) {
  try {
    const { username, password } = req.body;

    // Bootstrap simples: permite registrar se não existir nenhum usuário.
    const usersCount = await User.count();
    if (usersCount > 0) {
      return res.status(403).json({ error: 'Registro desabilitado após bootstrap' });
    }

    const password_hash = await bcrypt.hash(password, 10);

    const created = await sequelize.transaction(async (t) => {
      return User.create(
        {
          id: randomUUID(),
          username,
          password_hash,
          created_at: new Date()
        },
        { transaction: t }
      );
    });

    return res.status(201).json({ id: created.get('id'), username: created.get('username') });
  } catch (err) {
    return next(err);
  }
}

module.exports = { login, register };
