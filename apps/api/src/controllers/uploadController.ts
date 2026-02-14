import { Request, Response, NextFunction } from 'express';
import * as uploadService from '../services/uploadService.js';

export async function uploadStl(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, error: 'No file uploaded' });
      return;
    }
    const url = await uploadService.uploadStlFile(req.file, req.authUserId!);
    res.json({ success: true, data: { url } });
  } catch (err) {
    next(err);
  }
}
