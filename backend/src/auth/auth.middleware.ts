import type { NextFunction, Request, Response } from 'express';
import type { Rol } from '../generated/prisma/enums.js';
import type { AuthService, SessionUser } from './auth.service.js';

export const COOKIE_NAME = 'token';

declare module 'express-serve-static-core' {
  interface Request {
    user?: SessionUser;
  }
}

export function requireAuth(auth: AuthService) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const token = req.cookies?.[COOKIE_NAME];
    const user = token ? await auth.authenticate(token) : null;
    if (!user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }
    req.user = user;
    next();
  };
}

export function requireRole(minimum: Rol) {
  return (req: Request, res: Response, next: NextFunction) => {
    const allowed = req.user?.rol === 'PROPIETARIO' || req.user?.rol === minimum;
    if (!allowed) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    next();
  };
}
