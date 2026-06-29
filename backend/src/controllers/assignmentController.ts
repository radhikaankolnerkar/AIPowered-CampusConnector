import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Assignment, Submission } from '../models/Assignment';

export const createAssignment = async (req: AuthRequest, res: Response) => {
  try {
    const { title, description, department, subject, batch, deadline, maxMarks, attachments } = req.body;
    if (!title || !description || !department || !subject || !batch || !deadline || !maxMarks) {
      return res.status(400).json({ message: 'Missing required assignment fields' });
    }

    const assignment = new Assignment({
      title,
      description,
      department,
      subject,
      batch,
      deadline: new Date(deadline),
      maxMarks,
      attachments: attachments || [],
      createdBy: req.user!._id
    });

    await assignment.save();
    return res.status(201).json({ message: 'Assignment created successfully', assignment });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const submitAssignment = async (req: AuthRequest, res: Response) => {
  try {
    const { assignmentId, submissionText, fileUrl } = req.body;
    if (!assignmentId || !fileUrl) {
      return res.status(400).json({ message: 'Assignment ID and file URL are required' });
    }

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    // Check if submission is late
    const isLate = new Date() > new Date(assignment.deadline);

    const submission = new Submission({
      assignmentId,
      studentId: req.user!._id,
      submissionText,
      fileUrl,
      isLate,
      submittedAt: new Date()
    });

    await submission.save();
    return res.status(201).json({ message: 'Assignment submitted successfully', submission });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const gradeSubmission = async (req: AuthRequest, res: Response) => {
  try {
    const { submissionId, marksAwarded, feedback } = req.body;
    if (!submissionId || marksAwarded === undefined) {
      return res.status(400).json({ message: 'Submission ID and marks are required' });
    }

    const submission = await Submission.findById(submissionId).populate('assignmentId');
    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    const assignment = submission.assignmentId as any;
    if (marksAwarded > assignment.maxMarks) {
      return res.status(400).json({ message: `Marks cannot exceed maximum marks of ${assignment.maxMarks}` });
    }

    submission.marksAwarded = marksAwarded;
    submission.feedback = feedback;
    await submission.save();

    return res.status(200).json({ message: 'Submission graded successfully', submission });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getAssignments = async (req: AuthRequest, res: Response) => {
  try {
    const user = req.user!;
    let query: any = {};

    if (user.role === 'student' && user.studentProfile) {
      query.department = user.department;
      query.batch = user.studentProfile.batch;
    } else if (user.role === 'faculty') {
      query.createdBy = user._id;
    }

    const assignments = await Assignment.find(query).sort({ deadline: 1 });
    
    // For students, fetch their submission status for each assignment
    if (user.role === 'student') {
      const submissions = await Submission.find({ studentId: user._id });
      const submissionMap = new Map(submissions.map(s => [s.assignmentId.toString(), s]));

      const assignmentData = assignments.map(a => {
        const sub = submissionMap.get(a._id.toString());
        return {
          ...a.toObject(),
          submission: sub ? {
            id: sub._id,
            fileUrl: sub.fileUrl,
            submittedAt: sub.submittedAt,
            marksAwarded: sub.marksAwarded,
            feedback: sub.feedback,
            isLate: sub.isLate
          } : null
        };
      });

      return res.status(200).json({ assignments: assignmentData });
    }

    return res.status(200).json({ assignments });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getSubmissionsForAssignment = async (req: AuthRequest, res: Response) => {
  try {
    const { assignmentId } = req.params;
    const submissions = await Submission.find({ assignmentId })
      .populate('studentId', 'name email studentProfile')
      .sort({ submittedAt: 1 });

    return res.status(200).json({ submissions });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};
