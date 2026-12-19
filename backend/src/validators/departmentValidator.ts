import { body } from 'express-validator';

export const createDepartmentValidator = [
  body('name').notEmpty().withMessage('Department name is required'),
];

export const updateDepartmentValidator = [
  body('name').optional().notEmpty().withMessage('Department name is required'),
];
