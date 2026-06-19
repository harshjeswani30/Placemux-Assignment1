import { Router } from 'express';
import {
  signup,
  login,
  createOrUpdateProfile,
  getProfile,
  submitKyc,
  getKyc,
  getMe,
} from '../controllers/company.controller';
import { authMiddleware } from '../middleware/auth';

const router: Router = Router();

// Public routes
router.post('/signup', signup);
router.post('/login',  login);

// Protected routes (JWT required)
router.post('/profile', authMiddleware, createOrUpdateProfile);
router.get('/profile',  authMiddleware, getProfile);
router.post('/kyc',     authMiddleware, submitKyc);
router.get('/kyc',      authMiddleware, getKyc);
router.get('/me',       authMiddleware, getMe);

export default router;
