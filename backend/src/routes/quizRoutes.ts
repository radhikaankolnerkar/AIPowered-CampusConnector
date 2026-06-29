import { Router } from 'express';
import { verifyToken, authorizeRoles } from '../middleware/auth';
import {
  createQuiz,
  getQuizzes,
  submitQuizAnswers,
  getQuizSubmissions,
  gradeQuizSubmission
} from '../controllers/quizController';

const router = Router();

// Secure all quiz endpoints
router.use(verifyToken);

router.post('/', authorizeRoles('faculty'), createQuiz);
router.get('/', getQuizzes);
router.post('/submit', authorizeRoles('student'), submitQuizAnswers);
router.get('/submissions/:quizId', authorizeRoles('faculty'), getQuizSubmissions);
router.post('/grade', authorizeRoles('faculty'), gradeQuizSubmission);

export default router;
