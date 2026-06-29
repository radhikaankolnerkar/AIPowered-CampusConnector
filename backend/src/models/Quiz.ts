import mongoose, { Schema, Document } from 'mongoose';

export interface IQuiz extends Document {
  title: string;
  subject: string;
  type: 'mcq' | 'coding' | 'subjective';
  questions: {
    questionText: string;
    options?: string[]; // For MCQs
    correctAnswer?: string; // Correct answer option index or code boilerplate
  }[];
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface IQuizSubmission extends Document {
  quizId: mongoose.Types.ObjectId;
  studentId: mongoose.Types.ObjectId;
  answers: string[];
  score?: number;
  graded: boolean;
  feedback?: string;
  createdAt: Date;
}

const QuizSchema = new Schema<IQuiz>({
  title: { type: String, required: true },
  subject: { type: String, required: true },
  type: { type: String, enum: ['mcq', 'coding', 'subjective'], required: true },
  questions: [
    {
      questionText: { type: String, required: true },
      options: [{ type: String }],
      correctAnswer: { type: String }
    }
  ],
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

const QuizSubmissionSchema = new Schema<IQuizSubmission>({
  quizId: { type: Schema.Types.ObjectId, ref: 'Quiz', required: true },
  studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  answers: [{ type: String }],
  score: { type: Number },
  graded: { type: Boolean, default: false },
  feedback: { type: String }
}, { timestamps: true });

export const Quiz = mongoose.model<IQuiz>('Quiz', QuizSchema);
export const QuizSubmission = mongoose.model<IQuizSubmission>('QuizSubmission', QuizSubmissionSchema);
