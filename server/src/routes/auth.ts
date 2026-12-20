import bcrypt from 'bcryptjs';
import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import {
  AuthenticatedRequest,
  getJwtSecret,
  requireAuth,
} from '../middleware/auth';
import { AdminUser } from '../models/AdminUser';

const router = Router();

router.post('/login', async (req: Request, res: Response) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || !password) {
      res.status(400).json({ message: 'Email and password are required.' });
      return;
    }

    const admin = await AdminUser.findOne({ email });
    if (!admin) {
      res.status(401).json({ message: 'Invalid email or password.' });
      return;
    }

    const isMatch = await bcrypt.compare(password, admin.passwordHash);
    if (!isMatch) {
      res.status(401).json({ message: 'Invalid email or password.' });
      return;
    }

    const payload = {
      id: String(admin._id),
      email: admin.email,
      name: admin.name,
    };

    const token = jwt.sign(payload, getJwtSecret(), { expiresIn: '7d' });

    res.status(200).json({
      token,
      admin: payload,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Unable to complete login.' });
  }
});

router.get('/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  res.status(200).json({
    admin: req.admin,
  });
});

export default router;
