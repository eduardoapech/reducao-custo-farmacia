const express = require('express');
const { query } = require('express-validator');

const { authMiddleware } = require('../middlewares/authMiddleware');
const { validate } = require('../utils/validate');
const reportController = require('../controllers/reportController');

const router = express.Router();

router.use(authMiddleware);

router.get(
  '/summary',
  [query('from').optional().isISO8601(), query('to').optional().isISO8601()],
  validate,
  reportController.summary
);

module.exports = router;
