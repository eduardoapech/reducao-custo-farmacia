const { Medicine } = require('./Medicine');
const { Purchase } = require('./Purchase');
const { Sale } = require('./Sale');

Medicine.hasMany(Purchase, { foreignKey: 'medicine_id' });
Medicine.hasMany(Sale, { foreignKey: 'medicine_id' });

Purchase.belongsTo(Medicine, { foreignKey: 'medicine_id' });
Sale.belongsTo(Medicine, { foreignKey: 'medicine_id' });

module.exports = { Medicine, Purchase, Sale };
