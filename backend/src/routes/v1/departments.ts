import { Router } from 'express';
import { departmentController } from '../../controllers/departmentController';
import { authenticate, authorize } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { idValidator, paginationValidator } from '../../validators/commonValidator';

const router = Router();

router.use(authenticate);
router.get('/', paginationValidator, validate, departmentController.listDepartments);
router.get('/:id', idValidator, validate, departmentController.getDepartmentById);
router.post('/', authorize('admin', 'staff'), departmentController.createDepartment);
router.put('/:id', authorize('admin', 'staff'), idValidator, validate, departmentController.updateDepartment);
router.delete('/:id', authorize('admin'), idValidator, validate, departmentController.deleteDepartment);

export default router;
