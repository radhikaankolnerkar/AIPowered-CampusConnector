import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Quiz, QuizSubmission } from '../models/Quiz';

export const createQuiz = async (req: AuthRequest, res: Response) => {
  try {
    const { title, subject, type, questions } = req.body;
    if (!title || !subject || !type || !questions || !Array.isArray(questions)) {
      return res.status(400).json({ message: 'Missing required quiz specifications' });
    }

    const quiz = new Quiz({
      title,
      subject,
      type,
      questions,
      createdBy: req.user!._id
    });

    await quiz.save();
    return res.status(201).json({ message: 'Quiz created successfully', quiz });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getQuizzes = async (req: AuthRequest, res: Response) => {
  try {
    const quizzes = await Quiz.find().sort({ createdAt: -1 });
    return res.status(200).json({ quizzes });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const submitQuizAnswers = async (req: AuthRequest, res: Response) => {
  try {
    const { quizId, answers } = req.body;
    if (!quizId || !answers || !Array.isArray(answers)) {
      return res.status(400).json({ message: 'Quiz ID and answers array are required' });
    }

    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    let score = 0;
    let graded = false;

    // Automatic grading for MCQs
    if (quiz.type === 'mcq') {
      graded = true;
      quiz.questions.forEach((q, idx) => {
        if (q.correctAnswer === answers[idx]) {
          score += 1;
        }
      });
    }

    const submission = new QuizSubmission({
      quizId,
      studentId: req.user!._id,
      answers,
      score,
      graded
    });

    await submission.save();
    return res.status(201).json({ message: 'Quiz submitted successfully', submission });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getQuizSubmissions = async (req: AuthRequest, res: Response) => {
  try {
    const { quizId } = req.params;
    const submissions = await QuizSubmission.find({ quizId })
      .populate('studentId', 'fullName name email role profilePhoto')
      .sort({ createdAt: -1 });

    return res.status(200).json({ submissions });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const gradeQuizSubmission = async (req: AuthRequest, res: Response) => {
  try {
    const { submissionId, score, feedback } = req.body;
    if (!submissionId || score === undefined) {
      return res.status(400).json({ message: 'Submission ID and score are required' });
    }

    const submission = await QuizSubmission.findById(submissionId);
    if (!submission) {
      return res.status(404).json({ message: 'Quiz submission not found' });
    }

    submission.score = score;
    submission.feedback = feedback;
    submission.graded = true;
    await submission.save();

    return res.status(200).json({ message: 'Quiz graded successfully', submission });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};
