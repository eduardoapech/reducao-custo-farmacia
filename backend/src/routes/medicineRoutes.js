const express = require('express');
const { body, param, query } = require('express-validator');

const { authMiddleware } = require('../middlewares/authMiddleware');
const { validate } = require('../utils/validate');
const medicineController = require('../controllers/medicineController');

const router = express.Router();
const { UUID_LIKE_REGEX } = require('../utils/uuidLike');

router.use(authMiddleware);

router.get('/', medicineController.list);

router.get(
  '/near-expiry',
  [query('days').optional().isInt({ min: 1, max: 365 })],
  validate,
  medicineController.nearExpiry
);

router.post(
  '/',
  [
    body('name').isString().notEmpty(),
    body('supplier_name').isString().notEmpty(),
    body('purchase_price').isFloat({ min: 0 }),
    body('sale_price').isFloat({ min: 0 }),
    body('stock').isInt({ min: 0 }),
    body('expiry_date').optional({ nullable: true }).isISO8601()
  ],
  validate,
  medicineController.create
);

router.get(
  '/:id',
  [param('id').trim().matches(UUID_LIKE_REGEX)],
  validate,
  medicineController.getById
);

router.put(
  '/:id',
  [
    param('id').trim().matches(UUID_LIKE_REGEX),
    body('name').optional().isString().notEmpty(),
    body('supplier_name').optional().isString().notEmpty(),
    body('purchase_price').optional().isFloat({ min: 0 }),
    body('sale_price').optional().isFloat({ min: 0 }),
    body('stock').optional().isInt({ min: 0 }),
    body('expiry_date').optional({ nullable: true }).isISO8601()
  ],
  validate,
  medicineController.update
);

router.delete(
  '/:id',
  [param('id').trim().matches(UUID_LIKE_REGEX)],
  validate,
  medicineController.remove
);

module.exports = router;
