/**
 * AgroPoint – Auth Validators (express-validator)
 */
const { body, validationResult } = require('express-validator');

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }
  next();
};

const registerRules = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('phone').matches(/^[6-9]\d{9}$/).withMessage('Valid 10-digit phone required'),
  body('password').isLength({ min: 6 }).withMessage('Password min 6 characters')
    .matches(/[A-Z]/).withMessage('Must have uppercase')
    .matches(/[a-z]/).withMessage('Must have lowercase')
    .matches(/\d/).withMessage('Must have a number'),
  body('role').isIn(['farmer','consumer']).withMessage('Role must be farmer or consumer'),
  body('location.city').notEmpty().withMessage('City is required'),
];

const loginRules = [
  body('identifier').notEmpty().withMessage('Email or phone required'),
  body('password').notEmpty().withMessage('Password required'),
];

module.exports = { registerRules, loginRules, handleValidation };
