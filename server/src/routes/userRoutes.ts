import { Router } from 'express';
import {
  getUserProfile,
  getUserTweets,
  getUserLikes,
  followUser,
  updateProfile,
  getSuggestions,
  getFollowers,
  getFollowing,
} from '../controllers/userController';
import { protect, authHandler } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = Router();

router.get('/suggestions', protect, authHandler(getSuggestions));
router.put('/profile', protect, upload.fields([{ name: 'avatar', maxCount: 1 }, { name: 'coverImage', maxCount: 1 }]), authHandler(updateProfile));
router.get('/:username', getUserProfile);
router.get('/:username/tweets', getUserTweets);
router.get('/:username/likes', getUserLikes);
router.get('/:username/followers', getFollowers);
router.get('/:username/following', getFollowing);
router.post('/:id/follow', protect, authHandler(followUser));

export default router;
