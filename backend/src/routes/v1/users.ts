import { Router } from 'express';
import { userController } from '../../controllers/userController';
import { authenticate, authorize } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { idValidator, paginationValidator } from '../../validators/commonValidator';

const router = Router();

router.use(authenticate);
router.get('/', authorize('admin', 'staff'), paginationValidator, validate, userController.listUsers);
router.get('/:id', idValidator, validate, userController.getUserById);
router.post('/', authorize('admin', 'staff'), userController.createUser);
router.put('/:id', authorize('admin', 'staff'), idValidator, validate, userController.updateUser);
router.delete('/:id', authorize('admin'), idValidator, validate, userController.deleteUser);

export default router;
