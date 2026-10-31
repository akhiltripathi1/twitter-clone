import { Request, Response } from 'express';
import mongoose from 'mongoose';
import User from '../models/User';
import Tweet from '../models/Tweet';
import Notification from '../models/Notification';
import { AuthRequest } from '../middleware/auth';

// @desc    Get user profile
// @route   GET /api/users/:username
export const getUserProfile = async (req: Request, res: Response) => {
  const user = await User.findOne({ username: req.params.username.toLowerCase() })
    .select('-password')
    .populate('following', 'name username avatar')
    .populate('followers', 'name username avatar');

  if (!user) {
    res.status(404).json({ message: 'User not found' });
    return;
  }
  res.json(user);
};

// @desc    Get user tweets
// @route   GET /api/users/:username/tweets
export const getUserTweets = async (req: Request, res: Response) => {
  const user = await User.findOne({ username: req.params.username.toLowerCase() });
  if (!user) {
    res.status(404).json({ message: 'User not found' });
    return;
  }

  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const skip = (page - 1) * limit;

  const tweets = await Tweet.find({ author: user._id, replyTo: { $exists: false } })
    .populate('author', 'name username avatar')
    .populate({ path: 'retweetOf', populate: { path: 'author', select: 'name username avatar' } })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  res.json(tweets);
};

// @desc    Get user liked tweets
// @route   GET /api/users/:username/likes
export const getUserLikes = async (req: Request, res: Response) => {
  const user = await User.findOne({ username: req.params.username.toLowerCase() });
  if (!user) {
    res.status(404).json({ message: 'User not found' });
    return;
  }

  const tweets = await Tweet.find({ likes: user._id })
    .populate('author', 'name username avatar')
    .sort({ createdAt: -1 });

  res.json(tweets);
};

// @desc    Follow / unfollow user
// @route   POST /api/users/:id/follow
export const followUser = async (req: AuthRequest, res: Response) => {
  if (req.params.id === req.user!._id.toString()) {
    res.status(400).json({ message: 'Cannot follow yourself' });
    return;
  }

  const targetUser = await User.findById(req.params.id);
  const currentUser = await User.findById(req.user!._id);

  if (!targetUser || !currentUser) {
    res.status(404).json({ message: 'User not found' });
    return;
  }

  const isFollowing = currentUser.following.some((id) => id.toString() === req.params.id);

  if (isFollowing) {
    // Unfollow
    currentUser.following = currentUser.following.filter((id) => id.toString() !== req.params.id);
    targetUser.followers = targetUser.followers.filter((id) => id.toString() !== req.user!._id.toString());
  } else {
    // Follow
    currentUser.following.push(new mongoose.Types.ObjectId(req.params.id));
    targetUser.followers.push(req.user!._id);
    await Notification.create({
      recipient: targetUser._id,
      sender: req.user!._id,
      type: 'follow',
    });
  }

  await currentUser.save();
  await targetUser.save();

  res.json({
    following: !isFollowing,
    followersCount: targetUser.followers.length,
    followingCount: currentUser.following.length,
  });
};

// @desc    Update user profile
// @route   PUT /api/users/profile
export const updateProfile = async (req: AuthRequest, res: Response) => {
  const user = await User.findById(req.user!._id);
  if (!user) {
    res.status(404).json({ message: 'User not found' });
    return;
  }

  const { name, bio, location, website } = req.body;
  const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;

  if (name) user.name = name;
  if (bio !== undefined) user.bio = bio;
  if (location !== undefined) user.location = location;
  if (website !== undefined) user.website = website;

  if (files?.avatar?.[0]) {
    user.avatar = `/uploads/${files.avatar[0].filename}`;
  }
  if (files?.coverImage?.[0]) {
    user.coverImage = `/uploads/${files.coverImage[0].filename}`;
  }

  await user.save();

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
  });
};

// @desc    Get suggested users
// @route   GET /api/users/suggestions
export const getSuggestions = async (req: AuthRequest, res: Response) => {
  const following = req.user!.following;
  const users = await User.find({
    _id: { $nin: [...following, req.user!._id] },
  })
    .select('name username avatar bio followers')
    .limit(5);
  res.json(users);
};

// @desc    Get user followers
// @route   GET /api/users/:username/followers
export const getFollowers = async (req: Request, res: Response) => {
  const user = await User.findOne({ username: req.params.username })
    .populate('followers', 'name username avatar bio');
  if (!user) {
    res.status(404).json({ message: 'User not found' });
    return;
  }
  res.json(user.followers);
};

// @desc    Get user following
// @route   GET /api/users/:username/following
export const getFollowing = async (req: Request, res: Response) => {
  const user = await User.findOne({ username: req.params.username })
    .populate('following', 'name username avatar bio');
  if (!user) {
    res.status(404).json({ message: 'User not found' });
    return;
  }
  res.json(user.following);
};
