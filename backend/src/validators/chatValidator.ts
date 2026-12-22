import { body, param, query, ValidationChain } from 'express-validator';

export const chatValidation: ValidationChain[] = [
  body('message')
    .notEmpty()
    .withMessage('Message is required')
    .trim()
    .isLength({ min: 1, max: 2000 })
    .withMessage('Message must be between 1 and 2000 characters'),

  body('history')
    .optional()
    .isArray()
    .withMessage('History must be an array'),

  body('history.*.role')
    .optional()
    .isIn(['user', 'assistant', 'system'])
    .withMessage('Role must be user, assistant, or system'),

  body('history.*.content')
    .optional()
    .trim()
    .isLength({ min: 1, max: 2000 })
    .withMessage('Content must be between 1 and 2000 characters'),

  body('context')
    .optional()
    .trim()
    .isIn(['patient', 'doctor', 'receptionist', 'admin'])
    .withMessage('Context must be patient, doctor, receptionist, or admin')
];

export const chatHistoryValidation: ValidationChain[] = [
  param('userId')
    .optional()
    .isMongoId()
    .withMessage('Invalid user ID'),

  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
];

export const clearHistoryValidation: ValidationChain[] = [
  param('userId')
    .optional()
    .isMongoId()
    .withMessage('Invalid user ID')
];
