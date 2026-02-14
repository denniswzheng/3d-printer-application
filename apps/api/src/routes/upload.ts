import { Router } from 'express';
import multer from 'multer';
import * as uploadController from '../controllers/uploadController.js';
import { authMiddleware } from '../middleware/auth.js';
import { MAX_STL_FILE_SIZE } from '@printconnect/shared';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_STL_FILE_SIZE },
});

const router = Router();

router.use(authMiddleware);
router.post('/stl', upload.single('file'), uploadController.uploadStl);

export default router;
