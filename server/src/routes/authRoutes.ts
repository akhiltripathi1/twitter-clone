import { Router } from 'express';
import passport from 'passport';
import { register, login, getMe, logout, googleCallback } from '../controllers/authController';
import { protect, authHandler } from '../middleware/auth';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, authHandler(getMe));
router.post('/logout', logout);

// Google OAuth
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'], session: false }));
router.get(
  '/google/callback',
  passport.authenticate('google', { failureRedirect: '/login', session: false }),
  authHandler(googleCallback)
);

export default router;
