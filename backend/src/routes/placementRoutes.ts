import { Router } from 'express';
import { verifyToken, authorizeRoles } from '../middleware/auth';
import {
  createPlacementJob,
  getPlacementJobs,
  registerForJob,
  postInterviewExperience,
  getInterviewExperiences,
  checkResumeATS,
  buildResumeWithAI,
  startMockInterview,
  submitInterviewAnswer
} from '../controllers/placementController';

const router = Router();

// Placements Job board
router.route('/jobs')
  .post(verifyToken, authorizeRoles('admin'), createPlacementJob)
  .get(verifyToken, getPlacementJobs);
router.post('/jobs/register', verifyToken, authorizeRoles('student'), registerForJob);

// Career Sharing
router.route('/experiences')
  .post(verifyToken, postInterviewExperience)
  .get(verifyToken, getInterviewExperiences);

// AI Tools
router.post('/resume/check', verifyToken, checkResumeATS);
router.post('/resume/build', verifyToken, buildResumeWithAI);
router.post('/mock-interview/start', verifyToken, startMockInterview);
router.post('/mock-interview/submit', verifyToken, submitInterviewAnswer);

export default router;
