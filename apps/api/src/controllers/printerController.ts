import { Request, Response, NextFunction } from 'express';
import * as printerService from '../services/printerService.js';

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const printer = await printerService.createPrinter(req.authUserId!, req.body);
    res.status(201).json({ success: true, data: printer });
  } catch (err) {
    next(err);
  }
}

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const printers = await printerService.getPrinters(req.authUserId!);
    res.json({ success: true, data: printers });
  } catch (err) {
    next(err);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const printer = await printerService.getPrinterById(req.params.id);
    res.json({ success: true, data: printer });
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const printer = await printerService.updatePrinter(req.params.id, req.authUserId!, req.body);
    res.json({ success: true, data: printer });
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await printerService.deletePrinter(req.params.id, req.authUserId!);
    res.json({ success: true, message: 'Printer deleted' });
  } catch (err) {
    next(err);
  }
}
