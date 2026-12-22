import { Router } from 'express';
import { prescriptionController } from '../../controllers/prescriptionController';
import { authenticate, authorize } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { idValidator, paginationValidator } from '../../validators/commonValidator';

const router = Router();

router.use(authenticate);
router.get('/', authorize('admin', 'doctor', 'patient'), paginationValidator, validate, prescriptionController.listPrescriptions);
router.get('/:id', authorize('admin', 'doctor', 'patient'), idValidator, validate, prescriptionController.getPrescriptionById);
router.post('/', authorize('admin', 'doctor'), prescriptionController.createPrescription);
router.put('/:id', authorize('admin', 'doctor'), idValidator, validate, prescriptionController.updatePrescription);
router.delete('/:id', authorize('admin'), idValidator, validate, prescriptionController.deletePrescription);

export default router;
