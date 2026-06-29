import mongoose, { Schema, Document } from 'mongoose';

// 1. Lecture Summaries
export interface ILectureSummary extends Document {
  userId: mongoose.Types.ObjectId;
  fileName: string;
  fileUrl?: string;
  summaryText: string;
  mindMapJson?: string;
  difficultyLevel: 'easy' | 'medium' | 'hard';
  readingTimeMin: number;
  studyTimeMin: number;
  flashcards: Array<{
    front: string;
    back: string;
  }>;
  mcqs: Array<{
    question: string;
    options: string[];
    correctAnswer: string;
    explanation?: string;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const LectureSummarySchema = new Schema<ILectureSummary>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  fileName: { type: String, required: true },
  fileUrl: { type: String },
  summaryText: { type: String, required: true },
  mindMapJson: { type: String },
  difficultyLevel: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  readingTimeMin: { type: Number, default: 5 },
  studyTimeMin: { type: Number, default: 15 },
  flashcards: [
    {
      front: { type: String, required: true },
      back: { type: String, required: true }
    }
  ],
  mcqs: [
    {
      question: { type: String, required: true },
      options: [{ type: String, required: true }],
      correctAnswer: { type: String, required: true },
      explanation: { type: String }
    }
  ]
}, { timestamps: true });

// 2. Summary History Logs
export interface ISummaryHistory extends Document {
  userId: mongoose.Types.ObjectId;
  summaryId: mongoose.Types.ObjectId;
  action: 'create' | 'view' | 'delete' | 'export';
  createdAt: Date;
}

const SummaryHistorySchema = new Schema<ISummaryHistory>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  summaryId: { type: Schema.Types.ObjectId, ref: 'LectureSummary', required: true },
  action: { type: String, enum: ['create', 'view', 'delete', 'export'], required: true }
}, { timestamps: true });

export const LectureSummary = mongoose.model<ILectureSummary>('LectureSummary', LectureSummarySchema);
export const SummaryHistory = mongoose.model<ISummaryHistory>('SummaryHistory', SummaryHistorySchema);
