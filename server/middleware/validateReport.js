const { body, validationResult } = require('express-validator');

// Validation rules for creating a report
const reportValidationRules = [
  body('reporterName')
    .trim()
    .notEmpty().withMessage('Reporter name is required.')
    .isLength({ min: 2, max: 100 }).withMessage('Reporter name must be between 2 and 100 characters.'),
  
  body('contactEmail')
    .trim()
    .notEmpty().withMessage('Contact email is required.')
    .isEmail().withMessage('Please provide a valid email address.')
    .normalizeEmail(),

  body('contactPhone')
    .trim()
    .notEmpty().withMessage('Contact phone number is required.')
    .matches(/^[6-9]\d{9}$/).withMessage('Please provide a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.'),

  body('incidentDate')
    .notEmpty().withMessage('Incident date and time is required.')
    .custom((value) => {
      const date = new Date(value);
      if (isNaN(date.getTime())) {
        throw new Error('Invalid date format.');
      }
      if (date > new Date()) {
        throw new Error('Incident date cannot be in the future.');
      }
      return true;
    }),

  body('paymentApp')
    .trim()
    .notEmpty().withMessage('Payment app name is required.'),

  body('upiId')
    .trim()
    .notEmpty().withMessage('Fraudster UPI ID / VPA is required.')
    .matches(/^[a-zA-Z0-9.\-_]+@[a-zA-Z0-9.\-_]+$/).withMessage('Invalid UPI ID format (example: handle@upi or user@okaxis).'),

  body('amount')
    .notEmpty().withMessage('Amount involved is required.')
    .isFloat({ min: 1, max: 10000000 }).withMessage('Amount must be a positive number greater than ₹0.'),

  body('incidentType')
    .trim()
    .notEmpty().withMessage('Incident type/category is required.'),

  body('description')
    .trim()
    .notEmpty().withMessage('Detailed description of the incident is required.')
    .isLength({ min: 15 }).withMessage('Please describe the incident in at least 15 characters to assist investigators.')
];

// Helper middleware to handle validation results
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) {
    return next();
  }

  const extractedErrors = {};
  errors.array().forEach(err => {
    if (!extractedErrors[err.path]) {
      extractedErrors[err.path] = err.msg;
    }
  });

  return res.status(400).json({
    success: false,
    message: 'Validation failed. Please check the highlighted fields.',
    errors: extractedErrors
  });
};

module.exports = {
  reportValidationRules,
  validate
};
