import { Router } from 'express';
import { notificationController } from '../../controllers/notificationController';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { idValidator, paginationValidator } from '../../validators/commonValidator';

const router = Router();

router.use(authenticate);
router.get('/', paginationValidator, validate, notificationController.listNotifications);
router.post('/', notificationController.createNotification);
router.put('/:id/read', idValidator, validate, notificationController.markRead);
router.delete('/:id', idValidator, validate, notificationController.deleteNotification);

export default router;
