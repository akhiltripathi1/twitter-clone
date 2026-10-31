import { Router } from 'express';
import {
  createTweet,
  getFeed,
  getTweet,
  getTweetReplies,
  likeTweet,
  retweetTweet,
  deleteTweet,
  getAllTweets,
} from '../controllers/tweetController';
import { protect, authHandler } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = Router();

router.get('/', protect, authHandler(getAllTweets));
router.post('/', protect, upload.single('image'), authHandler(createTweet));
router.get('/feed', protect, authHandler(getFeed));
router.get('/:id', protect, authHandler(getTweet));
router.get('/:id/replies', protect, authHandler(getTweetReplies));
router.post('/:id/like', protect, authHandler(likeTweet));
router.post('/:id/retweet', protect, authHandler(retweetTweet));
router.delete('/:id', protect, authHandler(deleteTweet));

export default router;
