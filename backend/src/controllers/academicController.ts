import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Timetable, Department, Subject, Course } from '../models/Academic';
import { Attendance } from '../models/Attendance';
import User from '../models/User';

// TIMETABLE CONTROLLERS
export const uploadTimetable = async (req: AuthRequest, res: Response) => {
  try {
    const { department, batch, semester, slots } = req.body;
    if (!department || !batch || !semester || !slots) {
      return res.status(400).json({ message: 'Missing required timetable details' });
    }

    let tt = await Timetable.findOne({ department, batch, semester });
    if (tt) {
      tt.slots = slots;
      tt.lastUpdatedBy = req.user!._id as any;
      await tt.save();
    } else {
      tt = new Timetable({
        department,
        batch,
        semester,
        slots,
        lastUpdatedBy: req.user!._id
      });
      await tt.save();
    }

    return res.status(200).json({ message: 'Timetable uploaded successfully', timetable: tt });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getMyTimetable = async (req: AuthRequest, res: Response) => {
  try {
    const user = req.user!;
    let dept = user.department || 'General';
    
    // Support query parameters for flexible viewing, falling back to user's profile defaults
    let batch = (req.query.batch as string) || '2024-2028';
    if (!req.query.batch && user.role === 'student' && user.studentProfile?.batch) {
      batch = user.studentProfile.batch;
    }

    let semester = Number(req.query.semester) || user.semester || 6;

    // Find timetable
    const timetable = await Timetable.findOne({ department: dept, batch, semester });
    return res.status(200).json({ timetable });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const listTimetables = async (req: AuthRequest, res: Response) => {
  try {
    const timetables = await Timetable.find();
    return res.status(200).json({ timetables });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

// ATTENDANCE CONTROLLERS
export const markAttendance = async (req: AuthRequest, res: Response) => {
  try {
    const { studentId, subject, date, status } = req.body;
    if (!studentId || !subject || !status) {
      return res.status(400).json({ message: 'Student ID, Subject and Status are required' });
    }

    // Upsert attendance for that student, subject, and date (cleared time boundary)
    const targetDate = date ? new Date(date) : new Date();
    targetDate.setHours(0, 0, 0, 0);

    const attendance = await Attendance.findOneAndUpdate(
      { studentId, subject, date: targetDate },
      { status, markedBy: req.user!._id },
      { upsert: true, new: true }
    );

    // Update predictions cache on student profile
    const student = await User.findById(studentId);
    if (student && student.studentProfile) {
      const records = await Attendance.find({ studentId });
      const total = records.length;
      const present = records.filter(r => r.status === 'present' || r.status === 'late').length;
      
      const percentage = total > 0 ? (present / total) * 100 : 100;
      
      // Predict miss/attend count
      let classesCanMiss = 0;
      if (percentage >= 75) {
        // x <= present/0.75 - total
        classesCanMiss = Math.max(0, Math.floor(present / 0.75 - total));
      }

      student.studentProfile.attendancePredictions = {
        predictedPercentage: Math.round(percentage),
        classesCanMiss
      };
      await student.save();
    }

    return res.status(200).json({ message: 'Attendance logged', attendance });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getMyAttendance = async (req: AuthRequest, res: Response) => {
  try {
    const studentId = req.user!._id;
    const records = await Attendance.find({ studentId }).sort({ date: -1 });

    const total = records.length;
    const present = records.filter(r => r.status === 'present' || r.status === 'late').length;
    const percentage = total > 0 ? (present / total) * 100 : 100;

    // Calculate details
    let classesCanMiss = 0;
    let classesMustAttend = 0;
    if (percentage >= 75) {
      classesCanMiss = Math.max(0, Math.floor(present / 0.75 - total));
    } else {
      // (present + y)/(total + y) >= 0.75 => y >= 3*total - 4*present
      classesMustAttend = Math.max(0, 3 * total - 4 * present);
    }

    return res.status(200).json({
      percentage: Math.round(percentage),
      total,
      present,
      absent: total - present,
      classesCanMiss,
      classesMustAttend,
      records
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

// ACADEMIC TAXONOMY MANAGEMENT
export const manageDepartments = async (req: AuthRequest, res: Response) => {
  try {
    const { action, name, code, headOfDepartment } = req.body;
    if (action === 'create') {
      const dept = new Department({ name, code, headOfDepartment });
      await dept.save();
      return res.status(201).json({ message: 'Department created', dept });
    }
    const depts = await Department.find();
    return res.status(200).json({ depts });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const manageSubjects = async (req: AuthRequest, res: Response) => {
  try {
    const { action, name, code, department, credits } = req.body;
    if (action === 'create') {
      const sub = new Subject({ name, code, department, credits });
      await sub.save();
      return res.status(201).json({ message: 'Subject created', sub });
    }
    const subjects = await Subject.find();
    return res.status(200).json({ subjects });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const manageCourses = async (req: AuthRequest, res: Response) => {
  try {
    const { action, name, code, department, durationYears } = req.body;
    if (action === 'create') {
      const course = new Course({ name, code, department, durationYears });
      await course.save();
      return res.status(201).json({ message: 'Course created', course });
    }
    const courses = await Course.find();
    return res.status(200).json({ courses });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};
