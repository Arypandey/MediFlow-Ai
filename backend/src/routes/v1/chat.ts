import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import * as chatController from '../../controllers/chatController';
import {
  chatValidation,
  chatHistoryValidation
} from '../../validators/chatValidator';

const router = Router();




router.post('/', authenticate, chatValidation, chatController.chat);


router.get('/history', authenticate, chatHistoryValidation, chatController.getChatHistory);


router.delete('/history', authenticate, chatController.clearChatHistory);

export default router;
