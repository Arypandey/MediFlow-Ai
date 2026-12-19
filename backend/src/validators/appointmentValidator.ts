import { body } from 'express-validator';

export const createAppointmentValidator = [
  body('doctorId').notEmpty().withMessage('Doctor is required'),
  body('appointmentDate').isISO8601().withMessage('Valid date is required'),
  body('startTime').notEmpty().withMessage('Start time is required'),
  body('endTime').notEmpty().withMessage('End time is required'),
  body('reason').notEmpty().withMessage('Reason is required'),
];
