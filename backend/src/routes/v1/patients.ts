import { Router } from 'express';
import { patientController } from '../../controllers/patientController';
import { authenticate, authorize } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { idValidator, paginationValidator } from '../../validators/commonValidator';

const router = Router();

router.use(authenticate);
router.get('/', paginationValidator, validate, patientController.listPatients);
router.get('/:id', idValidator, validate, patientController.getPatientById);
router.post('/', authorize('admin', 'receptionist', 'staff'), patientController.createPatient);
router.put('/:id', authorize('admin', 'receptionist', 'staff'), idValidator, validate, patientController.updatePatient);
router.delete('/:id', authorize('admin'), idValidator, validate, patientController.deletePatient);

export default router;
