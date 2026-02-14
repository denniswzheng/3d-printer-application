import { Request, Response, NextFunction } from 'express';
import { supabase } from '../config/supabase.js';
import type { User } from '@printconnect/shared';

declare global {
  namespace Express {
    interface Request {
      user?: User;
      authUserId?: string;
    }
  }
}

export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ success: false, error: 'Missing authorization header' });
    return;
  }

  const token = authHeader.slice(7);

  try {
    const { data: { user: authUser }, error } = await supabase.auth.getUser(token);

    if (error || !authUser) {
      res.status(401).json({ success: false, error: 'Invalid or expired token' });
      return;
    }

    req.authUserId = authUser.id;

    const { data: profile } = await supabase
      .from('users')
      .select('*')
      .eq('id', authUser.id)
      .single();

    if (profile) {
      req.user = profile as User;
    }

    next();
  } catch {
    res.status(401).json({ success: false, error: 'Authentication failed' });
  }
}
