import { Router } from 'express';
import { medicalRecordController } from '../../controllers/medicalRecordController';
import { authenticate, authorize } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { idValidator, paginationValidator } from '../../validators/commonValidator';

const router = Router();

router.use(authenticate);
router.get('/', paginationValidator, validate, medicalRecordController.listMedicalRecords);
router.get('/:id', idValidator, validate, medicalRecordController.getMedicalRecordById);
router.post('/', authorize('admin', 'doctor'), medicalRecordController.createMedicalRecord);
router.put('/:id', authorize('admin', 'doctor'), idValidator, validate, medicalRecordController.updateMedicalRecord);
router.delete('/:id', authorize('admin'), idValidator, validate, medicalRecordController.deleteMedicalRecord);

export default router;
