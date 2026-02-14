import { Request, Response, NextFunction } from 'express';
import * as bidService from '../services/bidService.js';

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const bid = await bidService.createBid(req.params.jobId, req.authUserId!, req.body);
    res.status(201).json({ success: true, data: bid });
  } catch (err) {
    next(err);
  }
}

export async function listForJob(req: Request, res: Response, next: NextFunction) {
  try {
    const bids = await bidService.getBidsForJob(req.params.jobId);
    res.json({ success: true, data: bids });
  } catch (err) {
    next(err);
  }
}

export async function getMyBids(req: Request, res: Response, next: NextFunction) {
  try {
    const bids = await bidService.getMyBids(req.authUserId!);
    res.json({ success: true, data: bids });
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const bid = await bidService.updateBid(req.params.id, req.authUserId!, req.body);
    res.json({ success: true, data: bid });
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await bidService.deleteBid(req.params.id, req.authUserId!);
    res.json({ success: true, message: 'Bid deleted' });
  } catch (err) {
    next(err);
  }
}
