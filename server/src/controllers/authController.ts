import { Request, Response } from 'express';
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as JwtStrategy, ExtractJwt } from 'passport-jwt';
import User from '../models/User';
import { generateToken } from '../utils/generateToken';
import { AuthRequest } from '../middleware/auth';

// Configure Passport JWT Strategy
passport.use(
  new JwtStrategy(
    {
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: process.env.JWT_SECRET || 'supersecretjwtkey123456789xclone',
    },
    async (payload: { id: string }, done) => {
      try {
        const user = await User.findById(payload.id).select('-password');
        if (user) return done(null, user);
        return done(null, false);
      } catch (err) {
        return done(err, false);
      }
    }
  )
);

// Configure Google OAuth Strategy
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
      callbackURL: '/api/auth/google/callback',
    },
    async (_accessToken, _refreshToken, profile, done) => {
      try {
        let user = await User.findOne({ googleId: profile.id });
        if (!user) {
          const email = profile.emails?.[0]?.value || '';
          const existingUser = await User.findOne({ email });
          if (existingUser) {
            existingUser.googleId = profile.id;
            await existingUser.save();
            return done(null, existingUser);
          }
          const username = (profile.displayName?.toLowerCase().replace(/\s+/g, '') || 'user') + Math.floor(Math.random() * 9999);
          user = await User.create({
            name: profile.displayName || 'Google User',
            username: username.slice(0, 15),
            email,
            googleId: profile.id,
            avatar: profile.photos?.[0]?.value || '',
          });
        }
        return done(null, user);
      } catch (err) {
        return done(err as Error, undefined);
      }
    }
  )
);

// @desc    Register user
// @route   POST /api/auth/register
export const register = async (req: Request, res: Response) => {
  const { name, username, email, password } = req.body;
  if (!name || !username || !email || !password) {
    res.status(400).json({ message: 'Please fill all fields' });
    return;
  }
  const existingUser = await User.findOne({ $or: [{ email }, { username: username.toLowerCase() }] });
  if (existingUser) {
    res.status(400).json({ message: 'User already exists' });
    return;
  }
  const user = await User.create({ name, username, email, password });
  const token = generateToken(user._id.toString());
  res.status(201).json({
    token,
    user: {
      _id: user._id,
      name: user.name,
      username: user.username,
      email: user.email,
      avatar: user.avatar,
      bio: user.bio,
      following: user.following,
      followers: user.followers,
    },
  });
};

// @desc    Login user
// @route   POST /api/auth/login
export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ message: 'Please provide email and password' });
    return;
  }
  const user = await User.findOne({ email });
  if (!user || !user.password) {
    res.status(401).json({ message: 'Invalid credentials' });
    return;
  }
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    res.status(401).json({ message: 'Invalid credentials' });
    return;
  }
  const token = generateToken(user._id.toString());
  res.json({
    token,
    user: {
      _id: user._id,
      name: user.name,
      username: user.username,
      email: user.email,
      avatar: user.avatar,
      coverImage: user.coverImage,
      bio: user.bio,
      location: user.location,
      website: user.website,
      following: user.following,
      followers: user.followers,
    },
  });
};

// @desc    Get current user
// @route   GET /api/auth/me
export const getMe = async (req: AuthRequest, res: Response) => {
  const user = req.user;
  if (!user) {
    res.status(401).json({ message: 'Not authorized' });
    return;
  }
  res.json({
    _id: user._id,
    name: user.name,
    username: user.username,
    email: user.email,
    avatar: user.avatar,
    coverImage: user.coverImage,
    bio: user.bio,
    location: user.location,
    website: user.website,
    following: user.following,
    followers: user.followers,
    createdAt: user.createdAt,
  });
};

// @desc    Logout
// @route   POST /api/auth/logout
export const logout = (_req: Request, res: Response) => {
  res.clearCookie('token');
  res.json({ message: 'Logged out successfully' });
};

// @desc    Google OAuth callback
// @route   GET /api/auth/google/callback
export const googleCallback = async (req: AuthRequest, res: Response) => {
  const user = req.user;
  if (!user) {
    res.redirect(`${process.env.CLIENT_URL}/login?error=oauth_failed`);
    return;
  }
  const token = generateToken(user._id.toString());
  res.redirect(`${process.env.CLIENT_URL}/oauth/callback?token=${token}`);
};
