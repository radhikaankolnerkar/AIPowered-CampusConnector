import { Router } from 'express';
import { verifyToken } from '../middleware/auth';
import {
  createPost,
  getPosts,
  getPostDetails,
  likePost,
  commentPost,
  replyComment,
  toggleBookmark,
  reportPost
} from '../controllers/forumController';

const router = Router();

router.route('/')
  .post(verifyToken, createPost)
  .get(verifyToken, getPosts);

router.post('/bookmark', verifyToken, toggleBookmark);
router.post('/report', verifyToken, reportPost);

router.get('/:id', verifyToken, getPostDetails);
router.post('/:id/like', verifyToken, likePost);
router.post('/:id/comment', verifyToken, commentPost);
router.post('/comments/:commentId/reply', verifyToken, replyComment);

export default router;
