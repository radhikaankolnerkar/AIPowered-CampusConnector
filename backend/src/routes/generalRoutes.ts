import { Router } from 'express';
import { verifyToken, authorizeRoles } from '../middleware/auth';
import {
  createEvent,
  getEvents,
  registerForEvent,
  scanEventQR,
  reportLostFound,
  getLostFoundItems,
  claimItem,
  createPoll,
  getPolls,
  votePoll,
  getNotifications,
  markNotificationsRead,
  getAdminAnalytics,
  globalSearch
} from '../controllers/generalController';

const router = Router();

// Events
router.route('/events')
  .post(verifyToken, authorizeRoles('faculty', 'admin'), createEvent)
  .get(verifyToken, getEvents);
router.post('/events/register', verifyToken, authorizeRoles('student'), registerForEvent);
router.post('/events/scan-qr', verifyToken, authorizeRoles('faculty', 'admin'), scanEventQR);

// Lost & Found
router.route('/lostfound')
  .post(verifyToken, reportLostFound)
  .get(verifyToken, getLostFoundItems);
router.post('/lostfound/:id/claim', verifyToken, claimItem);

// Surveys/Polls
router.route('/polls')
  .post(verifyToken, authorizeRoles('faculty', 'admin'), createPoll)
  .get(verifyToken, getPolls);
router.post('/polls/vote', verifyToken, votePoll);

// Notifications
router.get('/notifications', verifyToken, getNotifications);
router.post('/notifications/read', verifyToken, markNotificationsRead);

// Global Search Engine
router.get('/search', verifyToken, globalSearch);

// Administrative Analytics
router.get('/analytics', verifyToken, authorizeRoles('admin'), getAdminAnalytics);

export default router;
