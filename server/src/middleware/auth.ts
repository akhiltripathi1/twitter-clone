import { Request, Response, NextFunction, RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import User, { IUser } from '../models/User';

export interface AuthRequest extends Request {
  user?: IUser;
}

// Type helper to cast AuthRequest handlers to standard RequestHandler
export type AuthHandler = (req: AuthRequest, res: Response, next: NextFunction) => Promise<void> | void;
export const authHandler = (fn: AuthHandler): RequestHandler =>
  (req, res, next) => fn(req as AuthRequest, res, next);

export const protect: RequestHandler = async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  let token = authReq.cookies?.token || authReq.headers.authorization?.split(' ')[1];
  if (!token) {
    res.status(401).json({ message: 'Not authorized' });
    return;
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id: string };
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      res.status(401).json({ message: 'User not found' });
      return;
    }
    authReq.user = user;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
};
