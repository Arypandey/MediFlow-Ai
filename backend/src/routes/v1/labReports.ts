import { Router } from 'express';
import { labReportController } from '../../controllers/labReportController';
import { authenticate, authorize } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { idValidator, paginationValidator } from '../../validators/commonValidator';

const router = Router();

router.use(authenticate);
router.get('/', paginationValidator, validate, labReportController.listLabReports);
router.get('/:id', idValidator, validate, labReportController.getLabReportById);
router.post('/', authorize('admin', 'doctor'), labReportController.createLabReport);
router.put('/:id', authorize('admin', 'doctor'), idValidator, validate, labReportController.updateLabReport);
router.delete('/:id', authorize('admin'), idValidator, validate, labReportController.deleteLabReport);

export default router;
