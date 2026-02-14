import { Router } from 'express';
import * as printerController from '../controllers/printerController.js';
import { authMiddleware } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createPrinterSchema, updatePrinterSchema } from '@printconnect/shared';

const router = Router();

router.use(authMiddleware);

router.post('/', validate(createPrinterSchema), printerController.create);
router.get('/', printerController.list);
router.get('/:id', printerController.getById);
router.put('/:id', validate(updatePrinterSchema), printerController.update);
router.delete('/:id', printerController.remove);

export default router;
