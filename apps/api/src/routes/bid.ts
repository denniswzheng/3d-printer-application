import { Router } from 'express';
import * as bidController from '../controllers/bidController.js';
import { authMiddleware } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { updateBidSchema } from '@printconnect/shared';

const router = Router();

router.use(authMiddleware);

router.get('/mine', bidController.getMyBids);
router.put('/:id', validate(updateBidSchema), bidController.update);
router.delete('/:id', bidController.remove);

export default router;
