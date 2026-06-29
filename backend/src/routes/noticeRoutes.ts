import { Router } from 'express';
import { verifyToken, authorizeRoles } from '../middleware/auth';
import { uploadNotice, getNotices, deleteNotice } from '../controllers/noticeController';

const router = Router();

router.route('/')
  .post(verifyToken, authorizeRoles('faculty', 'admin'), uploadNotice)
  .get(verifyToken, getNotices);

router.delete('/:id', verifyToken, authorizeRoles('faculty', 'admin'), deleteNotice);

export default router;
