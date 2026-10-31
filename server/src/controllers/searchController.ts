import { Request, Response } from 'express';
import User from '../models/User';
import Tweet from '../models/Tweet';

// @desc    Search users and tweets
// @route   GET /api/search?q=query
export const search = async (req: Request, res: Response) => {
  const q = req.query.q as string;
  if (!q || q.trim().length === 0) {
    res.json({ users: [], tweets: [] });
    return;
  }

  const regex = new RegExp(q.trim(), 'i');

  const [users, tweets] = await Promise.all([
    User.find({
      $or: [{ name: regex }, { username: regex }],
    })
      .select('name username avatar bio followers')
      .limit(10),
    Tweet.find({ content: regex, isRetweet: false })
      .populate('author', 'name username avatar')
      .sort({ createdAt: -1 })
      .limit(20),
  ]);

  res.json({ users, tweets });
};
