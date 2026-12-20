import { Router } from 'express';
import { appointmentController } from '../../controllers/appointmentController';
import { authenticate, authorize } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { idValidator, paginationValidator } from '../../validators/commonValidator';
import { createAppointmentValidator } from '../../validators/appointmentValidator';

const router = Router();

router.use(authenticate);
router.get('/', paginationValidator, validate, appointmentController.listAppointments);
router.get('/:id', idValidator, validate, appointmentController.getAppointmentById);
router.post('/', authorize('admin', 'doctor', 'patient', 'receptionist'), createAppointmentValidator, validate, appointmentController.createAppointment);
router.put('/:id', authorize('admin', 'doctor', 'receptionist'), idValidator, validate, appointmentController.updateAppointment);
router.delete('/:id', authorize('admin', 'patient'), idValidator, validate, appointmentController.deleteAppointment);

export default router;
