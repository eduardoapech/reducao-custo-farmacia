const express = require('express');
const multer = require('multer');
const { body } = require('express-validator');

const { authMiddleware } = require('../middlewares/authMiddleware');
const { validate } = require('../utils/validate');
const transactionController = require('../controllers/transactionController');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });
const { UUID_LIKE_REGEX } = require('../utils/uuidLike');

function firstOf(value) {
  return Array.isArray(value) ? value[0] : value;
}

router.use(authMiddleware);

router.post(
  '/purchase',
  upload.single('document'),
  [
    body('medicine_id').customSanitizer(firstOf).trim().matches(UUID_LIKE_REGEX),
    body('quantity').customSanitizer(firstOf).isInt({ min: 1 }),
    body('unit_price').customSanitizer(firstOf).isFloat({ min: 0 })
  ],
  validate,
  transactionController.purchase
);

router.post(
  '/purchase/batch',
  [
    body('items').isArray({ min: 1 }),
    body('items.*.medicine_id').trim().matches(UUID_LIKE_REGEX),
    body('items.*.quantity').isInt({ min: 1 }),
    body('items.*.unit_price').isFloat({ min: 0 })
  ],
  validate,
  transactionController.purchaseBatch
);

router.post(
  '/sale',
  upload.single('document'),
  [
    body('medicine_id').customSanitizer(firstOf).trim().matches(UUID_LIKE_REGEX),
    body('quantity').customSanitizer(firstOf).isInt({ min: 1 }),
    body('unit_price').customSanitizer(firstOf).isFloat({ min: 0 })
  ],
  validate,
  transactionController.sale
);

router.post(
  '/sale/batch',
  [
    body('items').isArray({ min: 1 }),
    body('items.*.medicine_id').trim().matches(UUID_LIKE_REGEX),
    body('items.*.quantity').isInt({ min: 1 }),
    body('items.*.unit_price').isFloat({ min: 0 })
  ],
  validate,
  transactionController.saleBatch
);

module.exports = router;
