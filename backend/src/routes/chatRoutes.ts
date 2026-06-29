import { Router } from 'express';
import { verifyToken } from '../middleware/auth';
import { getChats, createChat, getMessages, sendMessage } from '../controllers/chatController';

const router = Router();

router.route('/rooms')
  .get(verifyToken, getChats)
  .post(verifyToken, createChat);

router.get('/messages/:chatId', verifyToken, getMessages);
router.post('/messages', verifyToken, sendMessage);

export default router;
