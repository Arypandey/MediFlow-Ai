import { Router } from 'express';
import { register, login, logout, me, forgotPassword, resetPassword } from '../../controllers/authController';
import { registerValidator, loginValidator, forgotPasswordValidator, resetPasswordValidator } from '../../validators/authValidator';
import { validate } from '../../middleware/validate';
import { authenticate } from '../../middleware/auth';

const router = Router();

router.post('/register', registerValidator, validate, register);
router.post('/login', loginValidator, validate, login);
router.post('/logout', logout);
router.get('/me', authenticate, me);
router.post('/forgot-password', forgotPasswordValidator, validate, forgotPassword);
router.post('/reset-password', resetPasswordValidator, validate, resetPassword);

export default router;
