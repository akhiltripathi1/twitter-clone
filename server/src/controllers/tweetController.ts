import { Response } from 'express';
import mongoose from 'mongoose';
import Tweet from '../models/Tweet';
import Notification from '../models/Notification';
import { AuthRequest } from '../middleware/auth';

// @desc    Create tweet
// @route   POST /api/tweets
export const createTweet = async (req: AuthRequest, res: Response) => {
  const { content, replyTo } = req.body;
  const image = req.file ? `/uploads/${req.file.filename}` : undefined;

  if (!content && !image) {
    res.status(400).json({ message: 'Tweet must have content or image' });
    return;
  }

  const tweetData: {
    author: mongoose.Types.ObjectId;
    content: string;
    image?: string;
    replyTo?: mongoose.Types.ObjectId;
  } = {
    author: req.user!._id,
    content: content || '',
  };

  if (image) tweetData.image = image;
  if (replyTo) tweetData.replyTo = new mongoose.Types.ObjectId(replyTo);

  const tweet = await Tweet.create(tweetData);

  // If reply, add to parent's replies and send notification
  if (replyTo) {
    await Tweet.findByIdAndUpdate(replyTo, { $push: { replies: tweet._id } });
    const parentTweet = await Tweet.findById(replyTo);
    if (parentTweet && parentTweet.author.toString() !== req.user!._id.toString()) {
      await Notification.create({
        recipient: parentTweet.author,
        sender: req.user!._id,
        type: 'reply',
        tweet: tweet._id,
      });
    }
  }

  const populated = await Tweet.findById(tweet._id).populate('author', 'name username avatar');
  res.status(201).json(populated);
};

// @desc    Get tweet feed
// @route   GET /api/tweets/feed
export const getFeed = async (req: AuthRequest, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const skip = (page - 1) * limit;

  const followingIds = req.user!.following;
  const userIds = [...followingIds, req.user!._id];

  const tweets = await Tweet.find({
    author: { $in: userIds },
    replyTo: { $exists: false },
  })
    .populate('author', 'name username avatar verified')
    .populate({
      path: 'retweetOf',
      populate: { path: 'author', select: 'name username avatar' },
    })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  res.json(tweets);
};

// @desc    Get single tweet
// @route   GET /api/tweets/:id
export const getTweet = async (req: AuthRequest, res: Response) => {
  const tweet = await Tweet.findById(req.params.id)
    .populate('author', 'name username avatar bio')
    .populate({
      path: 'replyTo',
      populate: { path: 'author', select: 'name username avatar' },
    })
    .populate({
      path: 'retweetOf',
      populate: { path: 'author', select: 'name username avatar' },
    });

  if (!tweet) {
    res.status(404).json({ message: 'Tweet not found' });
    return;
  }
  res.json(tweet);
};

// @desc    Get tweet replies
// @route   GET /api/tweets/:id/replies
export const getTweetReplies = async (req: AuthRequest, res: Response) => {
  const replies = await Tweet.find({ replyTo: req.params.id })
    .populate('author', 'name username avatar')
    .sort({ createdAt: -1 });
  res.json(replies);
};

// @desc    Like / unlike tweet
// @route   POST /api/tweets/:id/like
export const likeTweet = async (req: AuthRequest, res: Response) => {
  const tweet = await Tweet.findById(req.params.id);
  if (!tweet) {
    res.status(404).json({ message: 'Tweet not found' });
    return;
  }

  const userId = req.user!._id;
  const isLiked = tweet.likes.some((id) => id.toString() === userId.toString());

  if (isLiked) {
    tweet.likes = tweet.likes.filter((id) => id.toString() !== userId.toString());
  } else {
    tweet.likes.push(userId);
    if (tweet.author.toString() !== userId.toString()) {
      await Notification.create({
        recipient: tweet.author,
        sender: userId,
        type: 'like',
        tweet: tweet._id,
      });
    }
  }

  await tweet.save();
  const updated = await Tweet.findById(tweet._id).populate('author', 'name username avatar');
  res.json(updated);
};

// @desc    Retweet / undo retweet
// @route   POST /api/tweets/:id/retweet
export const retweetTweet = async (req: AuthRequest, res: Response) => {
  const originalTweet = await Tweet.findById(req.params.id);
  if (!originalTweet) {
    res.status(404).json({ message: 'Tweet not found' });
    return;
  }

  const userId = req.user!._id;
  const alreadyRetweeted = originalTweet.retweets.some((id) => id.toString() === userId.toString());

  if (alreadyRetweeted) {
    // Undo retweet
    originalTweet.retweets = originalTweet.retweets.filter((id) => id.toString() !== userId.toString());
    await originalTweet.save();
    await Tweet.findOneAndDelete({ author: userId, retweetOf: originalTweet._id, isRetweet: true });
    const updated = await Tweet.findById(originalTweet._id).populate('author', 'name username avatar');
    res.json({ undone: true, tweet: updated });
  } else {
    originalTweet.retweets.push(userId);
    await originalTweet.save();

    const retweet = await Tweet.create({
      author: userId,
      content: originalTweet.content,
      retweetOf: originalTweet._id,
      isRetweet: true,
    });

    if (originalTweet.author.toString() !== userId.toString()) {
      await Notification.create({
        recipient: originalTweet.author,
        sender: userId,
        type: 'retweet',
        tweet: originalTweet._id,
      });
    }

    const populated = await Tweet.findById(retweet._id)
      .populate('author', 'name username avatar')
      .populate({ path: 'retweetOf', populate: { path: 'author', select: 'name username avatar' } });
    res.status(201).json({ undone: false, tweet: populated });
  }
};

// @desc    Delete tweet
// @route   DELETE /api/tweets/:id
export const deleteTweet = async (req: AuthRequest, res: Response) => {
  const tweet = await Tweet.findById(req.params.id);
  if (!tweet) {
    res.status(404).json({ message: 'Tweet not found' });
    return;
  }
  if (tweet.author.toString() !== req.user!._id.toString()) {
    res.status(403).json({ message: 'Not authorized' });
    return;
  }
  await tweet.deleteOne();
  res.json({ message: 'Tweet deleted' });
};

// @desc    Get all tweets (explore)
// @route   GET /api/tweets
export const getAllTweets = async (req: AuthRequest, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const skip = (page - 1) * limit;

  const tweets = await Tweet.find({ replyTo: { $exists: false }, isRetweet: false })
    .populate('author', 'name username avatar')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  res.json(tweets);
};
