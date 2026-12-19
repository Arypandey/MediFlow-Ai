import { Router } from 'express';
import { register, login, logout, me } from '../../controllers/authController';
import { registerValidator, loginValidator } from '../../validators/authValidator';
import { validate } from '../../middleware/validate';
import { authenticate } from '../../middleware/auth';

const router = Router();

router.post('/register', registerValidator, validate, register);
router.post('/login', loginValidator, validate, login);
router.post('/logout', logout);
router.get('/me', authenticate, me);

export default router;
