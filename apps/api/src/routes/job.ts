import { Router } from 'express';
import * as jobController from '../controllers/jobController.js';
import * as bidController from '../controllers/bidController.js';
import { authMiddleware } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createJobSchema, updateJobSchema, createBidSchema } from '@printconnect/shared';

const router = Router();

router.use(authMiddleware);

router.post('/', validate(createJobSchema), jobController.create);
router.get('/', jobController.list);
router.get('/mine', jobController.getMyJobs);
router.get('/:id', jobController.getById);
router.put('/:id', validate(updateJobSchema), jobController.update);
router.delete('/:id', jobController.remove);
router.post('/:id/accept-bid', jobController.acceptBid);
router.post('/:id/complete', jobController.complete);
router.post('/:id/confirm', jobController.confirm);

// Bids on a job
router.post('/:jobId/bids', validate(createBidSchema), bidController.create);
router.get('/:jobId/bids', bidController.listForJob);

export default router;
