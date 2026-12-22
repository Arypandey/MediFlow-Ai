import { Router } from 'express';
import { doctorController } from '../../controllers/doctorController';
import { authenticate, authorize } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { idValidator, paginationValidator } from '../../validators/commonValidator';
import { createDoctorValidation, updateDoctorValidation } from '../../validators/doctorValidator';

const router = Router();

router.use(authenticate);
router.get('/', paginationValidator, validate, doctorController.listDoctors);
router.get('/me', doctorController.getDoctorByUserId);
router.get('/:id', idValidator, validate, doctorController.getDoctorById);
router.post('/', authorize('admin'), createDoctorValidation, validate, doctorController.createDoctor);
router.put('/:id', authorize('admin'), idValidator, updateDoctorValidation, validate, doctorController.updateDoctor);
router.delete('/:id', authorize('admin'), idValidator, validate, doctorController.deleteDoctor);

export default router;
