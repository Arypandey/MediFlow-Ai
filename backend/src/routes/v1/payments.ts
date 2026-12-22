import { Router } from 'express';
import { paymentController } from '../../controllers/paymentController';
import { authenticate, authorize } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { idValidator, paginationValidator } from '../../validators/commonValidator';

const router = Router();

router.use(authenticate);
router.get('/', authorize('admin', 'receptionist', 'staff', 'patient'), paginationValidator, validate, paymentController.listPayments);
router.get('/:id', authorize('admin', 'receptionist', 'staff', 'patient'), idValidator, validate, paymentController.getPaymentById);
router.post('/', authorize('admin', 'receptionist', 'staff'), paymentController.createPayment);
router.put('/:id', authorize('admin', 'receptionist', 'staff'), idValidator, validate, paymentController.updatePayment);
router.delete('/:id', authorize('admin'), idValidator, validate, paymentController.deletePayment);

export default router;
