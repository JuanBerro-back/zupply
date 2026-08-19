import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User, UserRole } from '../types';
import { memoryDb } from '../db';

export interface AuthenticatedRequest extends Request {
  user?: User;
}

const JWT_SECRET = process.env.JWT_SECRET || 'zupply_super_secure_jwt_secret_token_2026_bga';

export function authenticateJWT(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    res.status(401).json({ error: 'Token de autorización no proporcionado' });
    return;
  }

  const token = authHeader.startsWith('Bearer ') ? authHeader.substring(7) : authHeader;

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    
    // Find user in store
    const user = memoryDb.users.find(u => u.id === decoded.id || u.username === decoded.username);
    if (!user) {
      res.status(401).json({ error: 'Usuario no encontrado o sesión inválida' });
      return;
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(403).json({ error: 'Token inválido o expirado' });
  }
}

export function authorizeRoles(...allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'No autenticado' });
      return;
    }

    if (!allowedRoles.includes(req.user.role_name)) {
      res.status(403).json({
        error: `Acceso denegado: El rol '${req.user.role_name}' no tiene permisos para esta acción`
      });
      return;
    }

    next();
  };
}
