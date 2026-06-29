import { Router } from 'express';
import { verifyToken, authorizeRoles } from '../middleware/auth';
import {
  createAssignment,
  submitAssignment,
  gradeSubmission,
  getAssignments,
  getSubmissionsForAssignment
} from '../controllers/assignmentController';

const router = Router();

router.route('/')
  .post(verifyToken, authorizeRoles('faculty', 'admin'), createAssignment)
  .get(verifyToken, getAssignments);

router.post('/submit', verifyToken, authorizeRoles('student'), submitAssignment);
router.post('/grade', verifyToken, authorizeRoles('faculty', 'admin'), gradeSubmission);
router.get('/:assignmentId/submissions', verifyToken, authorizeRoles('faculty', 'admin'), getSubmissionsForAssignment);

export default router;
