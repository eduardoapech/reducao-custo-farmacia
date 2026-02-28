const express = require('express');
const { body } = require('express-validator');

const { validate } = require('../utils/validate');
const { login, register } = require('../controllers/authController');

const router = express.Router();

router.post(
  '/login',
  [body('username').isString().notEmpty(), body('password').isString().notEmpty()],
  validate,
  login
);

router.post(
  '/register',
  [body('username').isString().isLength({ min: 3 }), body('password').isString().isLength({ min: 6 })],
  validate,
  register
);

module.exports = router;
