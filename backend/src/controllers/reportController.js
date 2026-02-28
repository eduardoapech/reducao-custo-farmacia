const { Op } = require('sequelize');

require('../models');
const { Purchase } = require('../models/Purchase');
const { Sale } = require('../models/Sale');
const { Medicine } = require('../models/Medicine');

function parseDate(value, fallback) {
  if (!value) return fallback;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? fallback : d;
}

async function summary(req, res, next) {
  try {
    const from = parseDate(req.query.from, new Date('1970-01-01'));
    const to = parseDate(req.query.to, new Date());

    const purchases = await Purchase.findAll({
      where: { purchased_at: { [Op.between]: [from, to] } },
      include: [{ model: Medicine }]
    });
    const sales = await Sale.findAll({
      where: { sold_at: { [Op.between]: [from, to] } },
      include: [{ model: Medicine }]
    });

    const totalCost = purchases.reduce((acc, p) => acc + Number(p.get('total_cost')), 0);
    const totalRevenue = sales.reduce((acc, s) => acc + Number(s.get('total_revenue')), 0);
    const profit = totalRevenue - totalCost;
    const margin = totalRevenue > 0 ? profit / totalRevenue : 0;

    const byMedicine = new Map();

    for (const p of purchases) {
      const medicine = p.Medicine;
      const medicineId = p.get('medicine_id');
      const key = medicineId;
      if (!byMedicine.has(key)) {
        byMedicine.set(key, {
          medicine_id: medicineId,
          name: medicine?.get('name') || 'Desconhecido',
          supplier_name: medicine?.get('supplier_name') || null,
          cost: 0,
          revenue: 0
        });
      }
      byMedicine.get(key).cost += Number(p.get('total_cost'));
    }

    for (const s of sales) {
      const medicine = s.Medicine;
      const medicineId = s.get('medicine_id');
      const key = medicineId;
      if (!byMedicine.has(key)) {
        byMedicine.set(key, {
          medicine_id: medicineId,
          name: medicine?.get('name') || 'Desconhecido',
          supplier_name: medicine?.get('supplier_name') || null,
          cost: 0,
          revenue: 0
        });
      }
      byMedicine.get(key).revenue += Number(s.get('total_revenue'));
    }

    const items = Array.from(byMedicine.values()).map((it) => {
      const itemProfit = it.revenue - it.cost;
      return {
        ...it,
        profit: itemProfit,
        margin: it.revenue > 0 ? itemProfit / it.revenue : 0
      };
    });

    return res.json({
      from,
      to,
      totals: {
        totalCost,
        totalRevenue,
        profit,
        margin
      },
      items,
      counts: {
        purchases: purchases.length,
        sales: sales.length
      }
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { summary };
