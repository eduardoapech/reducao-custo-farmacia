const { randomUUID } = require('crypto');
const { Op } = require('sequelize');

const { sequelize } = require('../shared/db');
const { Medicine } = require('../models/Medicine');

async function list(req, res, next) {
  try {
    const medicines = await Medicine.findAll({ order: [['name', 'ASC']] });
    return res.json(medicines);
  } catch (err) {
    return next(err);
  }
}

async function create(req, res, next) {
  try {
    const payload = req.body;
    const now = new Date();
    const created = await sequelize.transaction(async (t) => {
      return Medicine.create(
        {
          id: randomUUID(),
          ...payload,
          created_at: now,
          updated_at: now
        },
        { transaction: t }
      );
    });

    return res.status(201).json(created);
  } catch (err) {
    return next(err);
  }
}

async function getById(req, res, next) {
  try {
    const med = await Medicine.findByPk(req.params.id);
    if (!med) return res.status(404).json({ error: 'Medicamento não encontrado' });
    return res.json(med);
  } catch (err) {
    return next(err);
  }
}

async function update(req, res, next) {
  try {
    const med = await Medicine.findByPk(req.params.id);
    if (!med) return res.status(404).json({ error: 'Medicamento não encontrado' });

    await med.update({ ...req.body, updated_at: new Date() });
    return res.json(med);
  } catch (err) {
    return next(err);
  }
}

async function remove(req, res, next) {
  try {
    const med = await Medicine.findByPk(req.params.id);
    if (!med) return res.status(404).json({ error: 'Medicamento não encontrado' });
    await med.destroy();
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
}

async function nearExpiry(req, res, next) {
  try {
    const days = Number(req.query.days || 30);
    const limitDate = new Date();
    limitDate.setDate(limitDate.getDate() + days);

    const meds = await Medicine.findAll({
      where: {
        expiry_date: { [Op.ne]: null, [Op.lte]: limitDate }
      },
      order: [['expiry_date', 'ASC']]
    });

    return res.json({ days, items: meds });
  } catch (err) {
    return next(err);
  }
}

module.exports = { list, create, getById, update, remove, nearExpiry };
