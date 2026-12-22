import { body, query } from 'express-validator';
import { Router } from 'express';
import { medicalRecordController } from '../../controllers/medicalRecordController';
import { authenticate, authorize } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { idValidator, paginationValidator } from '../../validators/commonValidator';

const router = Router();

router.use(authenticate);
router.get(
  '/',
  authorize('admin', 'doctor', 'patient'),
  [
    ...paginationValidator,
    query('appointmentId').optional().isMongoId().withMessage('Invalid appointment ID'),
    query('patientId').optional().isMongoId().withMessage('Invalid patient ID'),
  ],
  validate,
  medicalRecordController.listMedicalRecords
);
router.get('/:id', authorize('admin', 'doctor', 'patient'), idValidator, validate, medicalRecordController.getMedicalRecordById);
router.post(
  '/',
  authorize('admin', 'doctor'),
  [
    body('diagnosis').trim().notEmpty().withMessage('Diagnosis is required'),
    body('treatment').trim().notEmpty().withMessage('Treatment is required'),
    body('appointmentId').optional().isMongoId().withMessage('Invalid appointment ID'),
    body('followUpDate').optional().isISO8601().withMessage('Invalid follow-up date'),
  ],
  validate,
  medicalRecordController.createMedicalRecord
);
router.put('/:id', authorize('admin', 'doctor'), idValidator, validate, medicalRecordController.updateMedicalRecord);
router.delete('/:id', authorize('admin'), idValidator, validate, medicalRecordController.deleteMedicalRecord);

export default router;
