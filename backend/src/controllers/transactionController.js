const { randomUUID } = require('crypto');

const { sequelize } = require('../shared/db');
require('../models');
const { Medicine } = require('../models/Medicine');
const { Purchase } = require('../models/Purchase');
const { Sale } = require('../models/Sale');
const { storeDocument } = require('../services/s3Service');

async function purchase(req, res, next) {
  try {
    const { medicine_id, quantity, unit_price } = req.body;
    const qty = Number(quantity);
    const price = Number(unit_price);

    const result = await sequelize.transaction(async (t) => {
      const med = await Medicine.findByPk(medicine_id, { transaction: t, lock: t.LOCK.UPDATE });
      if (!med) {
        const err = new Error('Medicamento não encontrado');
        err.statusCode = 404;
        throw err;
      }

      let doc = null;
      if (req.file) {
        doc = await storeDocument({
          buffer: req.file.buffer,
          originalname: req.file.originalname,
          contentType: req.file.mimetype,
          prefix: 'purchases'
        });
      }

      const purchaseRow = await Purchase.create(
        {
          id: randomUUID(),
          medicine_id,
          quantity: qty,
          unit_price: price,
          total_cost: qty * price,
          purchased_at: new Date(),
          document_key: doc?.key || null,
          document_url: doc?.url || null
        },
        { transaction: t }
      );

      await med.update({ stock: med.get('stock') + qty, updated_at: new Date() }, { transaction: t });
      return { purchase: purchaseRow, medicine: med };
    });

    return res.status(201).json(result);
  } catch (err) {
    return next(err);
  }
}

async function sale(req, res, next) {
  try {
    const { medicine_id, quantity, unit_price } = req.body;
    const qty = Number(quantity);
    const price = Number(unit_price);

    const result = await sequelize.transaction(async (t) => {
      const med = await Medicine.findByPk(medicine_id, { transaction: t, lock: t.LOCK.UPDATE });
      if (!med) {
        const err = new Error('Medicamento não encontrado');
        err.statusCode = 404;
        throw err;
      }

      const stock = med.get('stock');
      if (stock < qty) {
        const err = new Error('Estoque insuficiente');
        err.statusCode = 400;
        throw err;
      }

      let doc = null;
      if (req.file) {
        doc = await storeDocument({
          buffer: req.file.buffer,
          originalname: req.file.originalname,
          contentType: req.file.mimetype,
          prefix: 'sales'
        });
      }

      const saleRow = await Sale.create(
        {
          id: randomUUID(),
          medicine_id,
          quantity: qty,
          unit_price: price,
          total_revenue: qty * price,
          sold_at: new Date(),
          document_key: doc?.key || null,
          document_url: doc?.url || null
        },
        { transaction: t }
      );

      await med.update({ stock: stock - qty, updated_at: new Date() }, { transaction: t });
      return { sale: saleRow, medicine: med };
    });

    return res.status(201).json(result);
  } catch (err) {
    return next(err);
  }
}

async function purchaseBatch(req, res, next) {
  try {
    const items = req.body.items;
    const result = await sequelize.transaction(async (t) => {
      const created = [];
      let total_cost = 0;

      for (const it of items) {
        const medicine_id = it.medicine_id;
        const qty = Number(it.quantity);
        const price = Number(it.unit_price);

        const med = await Medicine.findByPk(medicine_id, { transaction: t, lock: t.LOCK.UPDATE });
        if (!med) {
          const err = new Error('Medicamento não encontrado');
          err.statusCode = 404;
          throw err;
        }

        const purchaseRow = await Purchase.create(
          {
            id: randomUUID(),
            medicine_id,
            quantity: qty,
            unit_price: price,
            total_cost: qty * price,
            purchased_at: new Date(),
            document_key: null,
            document_url: null
          },
          { transaction: t }
        );

        total_cost += qty * price;
        await med.update({ stock: med.get('stock') + qty, updated_at: new Date() }, { transaction: t });
        created.push({ purchase: purchaseRow, medicine: med });
      }

      return { items: created, totals: { total_cost } };
    });

    return res.status(201).json(result);
  } catch (err) {
    return next(err);
  }
}

async function saleBatch(req, res, next) {
  try {
    const items = req.body.items;
    const result = await sequelize.transaction(async (t) => {
      const created = [];
      let total_revenue = 0;

      for (const it of items) {
        const medicine_id = it.medicine_id;
        const qty = Number(it.quantity);
        const price = Number(it.unit_price);

        const med = await Medicine.findByPk(medicine_id, { transaction: t, lock: t.LOCK.UPDATE });
        if (!med) {
          const err = new Error('Medicamento não encontrado');
          err.statusCode = 404;
          throw err;
        }

        const stock = med.get('stock');
        if (stock < qty) {
          const err = new Error('Estoque insuficiente');
          err.statusCode = 400;
          throw err;
        }

        const saleRow = await Sale.create(
          {
            id: randomUUID(),
            medicine_id,
            quantity: qty,
            unit_price: price,
            total_revenue: qty * price,
            sold_at: new Date(),
            document_key: null,
            document_url: null
          },
          { transaction: t }
        );

        total_revenue += qty * price;
        await med.update({ stock: stock - qty, updated_at: new Date() }, { transaction: t });
        created.push({ sale: saleRow, medicine: med });
      }

      return { items: created, totals: { total_revenue } };
    });

    return res.status(201).json(result);
  } catch (err) {
    return next(err);
  }
}

module.exports = { purchase, sale, purchaseBatch, saleBatch };
