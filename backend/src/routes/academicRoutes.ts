import { Router } from 'express';
import { verifyToken, authorizeRoles } from '../middleware/auth';
import {
  uploadTimetable,
  getMyTimetable,
  listTimetables,
  markAttendance,
  getMyAttendance,
  manageDepartments,
  manageSubjects,
  manageCourses
} from '../controllers/academicController';

const router = Router();

// Timetable
router.post('/timetable/upload', verifyToken, authorizeRoles('faculty', 'admin'), uploadTimetable);
router.get('/timetable/my', verifyToken, getMyTimetable);
router.get('/timetable/all', verifyToken, listTimetables);

// Attendance
router.post('/attendance/mark', verifyToken, authorizeRoles('faculty', 'admin'), markAttendance);
router.get('/attendance/my', verifyToken, getMyAttendance);

// Academic Setup/Meta
router.route('/departments')
  .get(verifyToken, manageDepartments)
  .post(verifyToken, authorizeRoles('admin'), manageDepartments);

router.route('/subjects')
  .get(verifyToken, manageSubjects)
  .post(verifyToken, authorizeRoles('admin'), manageSubjects);

router.route('/courses')
  .get(verifyToken, manageCourses)
  .post(verifyToken, authorizeRoles('admin'), manageCourses);

export default router;
