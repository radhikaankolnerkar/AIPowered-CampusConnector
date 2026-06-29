import mongoose, { Schema, Document } from 'mongoose';

// 1. AI Doubts Log
export interface IAIDoubt extends Document {
  studentId: mongoose.Types.ObjectId;
  topic: string;
  courseContext: string;
  mode: 'beginner' | 'intermediate' | 'advanced';
  response: string;
  createdAt: Date;
}

const AIDoubtSchema = new Schema<IAIDoubt>({
  studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  topic: { type: String, required: true },
  courseContext: { type: String, required: true },
  mode: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'intermediate' },
  response: { type: String, required: true }
}, { timestamps: true });

// 2. Code Analysis History
export interface ICodeAnalysis extends Document {
  studentId: mongoose.Types.ObjectId;
  code: string;
  language: string;
  analysisText: string;
  createdAt: Date;
}

const CodeAnalysisSchema = new Schema<ICodeAnalysis>({
  studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  code: { type: String, required: true },
  language: { type: String, required: true },
  analysisText: { type: String, required: true }
}, { timestamps: true });

// 3. MCQ History
export interface IMCQHistory extends Document {
  studentId: mongoose.Types.ObjectId;
  subject: string;
  unit?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  questions: Array<{
    questionText: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
  }>;
  createdAt: Date;
}

const MCQHistorySchema = new Schema<IMCQHistory>({
  studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  subject: { type: String, required: true },
  unit: { type: String },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  questions: [
    {
      questionText: { type: String, required: true },
      options: [{ type: String, required: true }],
      correctAnswer: { type: String, required: true },
      explanation: { type: String }
    }
  ]
}, { timestamps: true });

// 4. Viva History
export interface IVivaHistory extends Document {
  studentId: mongoose.Types.ObjectId;
  subject: string;
  questions: Array<{
    questionText: string;
    modelAnswer: string;
  }>;
  createdAt: Date;
}

const VivaHistorySchema = new Schema<IVivaHistory>({
  studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  subject: { type: String, required: true },
  questions: [
    {
      questionText: { type: String, required: true },
      modelAnswer: { type: String, required: true }
    }
  ]
}, { timestamps: true });

// Export Models
export const AIDoubt = mongoose.model<IAIDoubt>('AIDoubt', AIDoubtSchema);
export const CodeAnalysis = mongoose.model<ICodeAnalysis>('CodeAnalysis', CodeAnalysisSchema);
export const MCQHistory = mongoose.model<IMCQHistory>('MCQHistory', MCQHistorySchema);
export const VivaHistory = mongoose.model<IVivaHistory>('VivaHistory', VivaHistorySchema);
