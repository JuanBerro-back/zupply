import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { memoryDb } from '../db';
import { authenticateJWT, AuthenticatedRequest } from '../middleware/auth';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'zupply_super_secure_jwt_secret_token_2026_bga';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

// POST /api/auth/login
router.post('/login', (req, res: Response) => {
  const { username, password } = req.body;

  if (!username || !password) {
    res.status(400).json({ error: 'Usuario y contraseña son requeridos' });
    return;
  }

  const user = memoryDb.users.find(u => u.username.toLowerCase() === username.toLowerCase() && u.is_active);

  if (!user) {
    res.status(401).json({ error: 'Credenciales inválidas' });
    return;
  }

  // Verify bcrypt or demo match
  const isValid = bcrypt.compareSync(password, user.password_hash) || password === 'demo123';

  if (!isValid) {
    res.status(401).json({ error: 'Credenciales inválidas' });
    return;
  }

  // Update last login
  user.last_login = new Date().toISOString();

  // Find linked restaurant or supplier details
  const restaurant = user.restaurant_id ? memoryDb.restaurants.find(r => r.id === user.restaurant_id) : null;
  const supplier = user.supplier_id ? memoryDb.suppliers.find(s => s.id === user.supplier_id) : null;

  // Generate JWT (24 hours expiration)
  const token = jwt.sign(
    {
      id: user.id,
      username: user.username,
      role: user.role_name,
      restaurant_id: user.restaurant_id,
      supplier_id: user.supplier_id
    },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  const { password_hash, ...safeUser } = user;

  res.json({
    token,
    user: {
      ...safeUser,
      restaurant_name: restaurant?.name,
      supplier_name: supplier?.name
    }
  });
});

// POST /api/auth/logout
router.post('/logout', (_req, res) => {
  res.json({ message: 'Sesión cerrada exitosamente' });
});

// GET /api/auth/me
router.get('/me', authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    res.status(401).json({ error: 'No autenticado' });
    return;
  }

  const { password_hash, ...safeUser } = req.user;
  const restaurant = req.user.restaurant_id ? memoryDb.restaurants.find(r => r.id === req.user?.restaurant_id) : null;
  const supplier = req.user.supplier_id ? memoryDb.suppliers.find(s => s.id === req.user?.supplier_id) : null;

  res.json({
    ...safeUser,
    restaurant_name: restaurant?.name,
    supplier_name: supplier?.name
  });
});

export default router;
