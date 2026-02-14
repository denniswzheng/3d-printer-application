import { Router } from 'express';
import * as messageController from '../controllers/messageController.js';
import { authMiddleware } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createConversationSchema, sendMessageSchema } from '@printconnect/shared';

const router = Router();

router.use(authMiddleware);

router.get('/conversations', messageController.getConversations);
router.post('/conversations', validate(createConversationSchema), messageController.createConversation);
router.get('/conversations/:id/messages', messageController.getMessages);
router.post('/conversations/:id/messages', validate(sendMessageSchema), messageController.sendMessage);

export default router;
