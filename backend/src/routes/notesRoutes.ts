import { Router } from 'express';
import { verifyToken } from '../middleware/auth';
import { uploadNotes, getNotes, rateNotes, commentNotes, getRecommendedNotes } from '../controllers/notesController';

const router = Router();

router.route('/')
  .post(verifyToken, uploadNotes)
  .get(verifyToken, getNotes);

router.get('/recommended', verifyToken, getRecommendedNotes);
router.post('/rate', verifyToken, rateNotes);
router.post('/comment', verifyToken, commentNotes);

export default router;
