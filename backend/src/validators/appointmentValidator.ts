import { body } from 'express-validator';

export const createAppointmentValidator = [
  body('doctorId').notEmpty().withMessage('Doctor is required'),
  body('appointmentDate').isISO8601().withMessage('Valid date is required'),
  body('startTime').notEmpty().withMessage('Start time is required'),
  body('reason').notEmpty().withMessage('Reason is required'),
  body('bloodGroup').optional().isIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']).withMessage('Valid blood group is required'),
  body('medicalHistory')
    .optional({ checkFalsy: true })
    .isString()
    .isLength({ max: 2000 })
    .withMessage('Medical history must be 2000 characters or fewer'),
  body('allergies')
    .optional({ checkFalsy: true })
    .isString()
    .isLength({ max: 500 })
    .withMessage('Allergies must be 500 characters or fewer'),
];
