import { Request, Response, NextFunction } from 'express';
import * as jobService from '../services/jobService.js';

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const job = await jobService.createJob(req.authUserId!, req.body);
    res.status(201).json({ success: true, data: job });
  } catch (err) {
    next(err);
  }
}

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const filters = {
      status: req.query.status as string | undefined,
      zip_code: req.query.zip_code as string | undefined,
    };
    const jobs = await jobService.getJobs(filters);
    res.json({ success: true, data: jobs });
  } catch (err) {
    next(err);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const job = await jobService.getJobById(req.params.id);
    res.json({ success: true, data: job });
  } catch (err) {
    next(err);
  }
}

export async function getMyJobs(req: Request, res: Response, next: NextFunction) {
  try {
    const jobs = await jobService.getMyJobs(req.authUserId!);
    res.json({ success: true, data: jobs });
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const job = await jobService.updateJob(req.params.id, req.authUserId!, req.body);
    res.json({ success: true, data: job });
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await jobService.deleteJob(req.params.id, req.authUserId!);
    res.json({ success: true, message: 'Job deleted' });
  } catch (err) {
    next(err);
  }
}

export async function acceptBid(req: Request, res: Response, next: NextFunction) {
  try {
    const job = await jobService.acceptBid(req.params.id, req.body.bid_id, req.authUserId!);
    res.json({ success: true, data: job });
  } catch (err) {
    next(err);
  }
}

export async function complete(req: Request, res: Response, next: NextFunction) {
  try {
    const job = await jobService.completeJob(req.params.id, req.authUserId!);
    res.json({ success: true, data: job });
  } catch (err) {
    next(err);
  }
}

export async function confirm(req: Request, res: Response, next: NextFunction) {
  try {
    const job = await jobService.confirmJob(req.params.id, req.authUserId!);
    res.json({ success: true, data: job });
  } catch (err) {
    next(err);
  }
}
