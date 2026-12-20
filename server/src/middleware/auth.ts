import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

export interface AdminJwtPayload {
  id: string;
  email: string;
  name: string;
}

export interface AuthenticatedRequest extends Request {
  admin?: AdminJwtPayload;
}

export function getJwtSecret(): string {
  return process.env.JWT_SECRET || 'dev_ojana_trails_jwt_secret_change_me';
}

export function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Authentication required.' });
    return;
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    res.status(401).json({ message: 'Authentication token missing.' });
    return;
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret()) as AdminJwtPayload;
    req.admin = decoded;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired session token.' });
  }
}
