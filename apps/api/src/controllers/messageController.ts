import { Request, Response, NextFunction } from 'express';
import * as messageService from '../services/messageService.js';

export async function getConversations(req: Request, res: Response, next: NextFunction) {
  try {
    const conversations = await messageService.getConversations(req.authUserId!);
    res.json({ success: true, data: conversations });
  } catch (err) {
    next(err);
  }
}

export async function createConversation(req: Request, res: Response, next: NextFunction) {
  try {
    const conversation = await messageService.createConversation(req.authUserId!, req.body);
    res.status(201).json({ success: true, data: conversation });
  } catch (err) {
    next(err);
  }
}

export async function getMessages(req: Request, res: Response, next: NextFunction) {
  try {
    const messages = await messageService.getMessages(req.params.id, req.authUserId!);
    res.json({ success: true, data: messages });
  } catch (err) {
    next(err);
  }
}

export async function sendMessage(req: Request, res: Response, next: NextFunction) {
  try {
    const message = await messageService.sendMessage(req.params.id, req.authUserId!, req.body);
    res.status(201).json({ success: true, data: message });
  } catch (err) {
    next(err);
  }
}
