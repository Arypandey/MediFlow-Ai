import { body, ValidationChain } from 'express-validator';

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const slotPattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

export const createDoctorValidation: ValidationChain[] = [
  body('userId').optional({ checkFalsy: true }).isMongoId().withMessage('A valid user ID is required'),
  body('name').if((_, { req }) => !req.body.userId).trim().notEmpty().withMessage('Name is required'),
  body('email').if((_, { req }) => !req.body.userId).trim().isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password').if((_, { req }) => !req.body.userId).isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('doctorId').optional().trim().notEmpty().withMessage('Doctor ID cannot be empty'),
  body('phone').optional({ checkFalsy: true }).trim(),
  body('department').trim().notEmpty().withMessage('Department is required'),
  body('specialization').trim().notEmpty().withMessage('Specialization is required'),
  body('experience').isInt({ min: 0 }).withMessage('Experience must be a non-negative number'),
  body('consultationFee').isFloat({ min: 0 }).withMessage('Consultation fee must be a non-negative number'),
  body('availableDays').optional().isArray().withMessage('Available days must be a list'),
  body('availableDays.*').optional().isIn(days).withMessage('Available days must use weekday abbreviations'),
  body('availableSlots').optional().isArray().withMessage('Available slots must be a list'),
  body('availableSlots.*').optional().matches(slotPattern).withMessage('Time slots must use 24-hour HH:mm format'),
];

export const updateDoctorValidation: ValidationChain[] = [
  body('department').optional().trim().notEmpty().withMessage('Department cannot be empty'),
  body('specialization').optional().trim().notEmpty().withMessage('Specialization cannot be empty'),
  body('experience').optional().isInt({ min: 0 }).withMessage('Experience must be a non-negative number'),
  body('consultationFee').optional().isFloat({ min: 0 }).withMessage('Consultation fee must be a non-negative number'),
  body('availableDays').optional().isArray().withMessage('Available days must be a list'),
  body('availableDays.*').optional().isIn(days).withMessage('Available days must use weekday abbreviations'),
  body('availableSlots').optional().isArray().withMessage('Available slots must be a list'),
  body('availableSlots.*').optional().matches(slotPattern).withMessage('Time slots must use 24-hour HH:mm format'),
];
