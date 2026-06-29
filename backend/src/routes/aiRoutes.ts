import { Router } from 'express';
import { verifyToken } from '../middleware/auth';
import {
  getAIChatResponse,
  getAIStudyPlan,
  summarizeLecture,
  getAIDoubtSolve,
  getAIRecommendationList,
  submitAIFeedback,
  getAIHistoryList,
  renameConversation,
  pinConversation,
  deleteConversation,
  getConversationList,
  updateStudyPlan,
  deleteStudyPlan,
  saveStudyProgress,
  getStudyProgress,
  explainCodeController,
  generateMCQsController,
  generateVivaController,
  assignmentHelperController,
  projectMentorController,
  generateLectureSummaryController,
  generateSummaryFlashcards,
  generateSummaryMCQs,
  downloadSummaryController,
  deleteSummaryController,
  generateResumeController,
  evaluateInterviewController,
  getInAppNotifications,
  markNotificationAsRead,
  getStudentAnalyticsDashboard
} from '../controllers/aiController';

const router = Router();

// Lock all endpoints under JWT auth
router.use(verifyToken);

router.post('/chatbot', getAIChatResponse);
router.post('/planner', getAIStudyPlan);
router.post('/summarizer', summarizeLecture);
router.post('/doubt-solver', getAIDoubtSolve);
router.get('/recommendations', getAIRecommendationList);
router.post('/feedback', submitAIFeedback);
router.get('/history', getAIHistoryList);

// Conversation Memory & Management Endpoints
router.post('/conversation/rename', renameConversation);
router.post('/conversation/pin', pinConversation);
router.delete('/conversation/:conversationId', deleteConversation);
router.get('/conversations', getConversationList);

// AI Study Planner Core Endpoints
router.put('/planner/:id', updateStudyPlan);
router.delete('/planner/:id', deleteStudyPlan);
router.post('/planner/progress', saveStudyProgress);
router.get('/planner/progress', getStudyProgress);

// Coding Mentor & Tutor Endpoints
router.post('/explain-code', explainCodeController);
router.post('/mcq/generate', generateMCQsController);
router.post('/viva/generate', generateVivaController);
router.post('/assignment/help', assignmentHelperController);
router.post('/project/mentor', projectMentorController);

// AI Lecture Summarizer Core Endpoints
router.post('/summarizer/generate', generateLectureSummaryController);
router.post('/summarizer/flashcards', generateSummaryFlashcards);
router.post('/summarizer/mcqs', generateSummaryMCQs);
router.get('/summarizer/:id/download', downloadSummaryController);
router.delete('/summarizer/:id', deleteSummaryController);

// AI Resume & Version Builder Endpoints
router.post('/resume/generate', generateResumeController);

// AI Mock Interview Evaluator Endpoints
router.post('/interview/evaluate', evaluateInterviewController);

// Centralized Notifications Endpoints
router.get('/notifications', getInAppNotifications);
router.put('/notifications/:id/read', markNotificationAsRead);

// Personal AI Analytics Dashboard Endpoints
router.get('/analytics/dashboard', getStudentAnalyticsDashboard);

export default router;
