import mongoose, { Schema, Document } from 'mongoose';

export interface IPlacementJob extends Document {
  company: string;
  role: string;
  description: string;
  eligibilityCGPA: number;
  packageLPA: number;
  deadline: Date;
  registeredStudents: mongoose.Types.ObjectId[];
  createdBy: mongoose.Types.ObjectId;
}

export interface IInterviewExperience extends Document {
  studentId: mongoose.Types.ObjectId;
  company: string;
  role: string;
  packageLPA?: number;
  difficulty: 'easy' | 'medium' | 'hard';
  roundDetails: string;
  tips: string;
}

export interface IMockInterview extends Document {
  studentId: mongoose.Types.ObjectId;
  role: string;
  transcript: {
    question: string;
    answer: string;
    score: number;
    feedback: string;
  }[];
  overallScore: number;
  overallFeedback: string;
  createdAt: Date;
}

const PlacementJobSchema = new Schema<IPlacementJob>({
  company: { type: String, required: true },
  role: { type: String, required: true },
  description: { type: String, required: true },
  eligibilityCGPA: { type: Number, default: 6.0 },
  packageLPA: { type: Number, required: true },
  deadline: { type: Date, required: true },
  registeredStudents: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

const InterviewExperienceSchema = new Schema<IInterviewExperience>({
  studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  company: { type: String, required: true },
  role: { type: String, required: true },
  packageLPA: { type: Number },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  roundDetails: { type: String, required: true },
  tips: { type: String, required: true }
}, { timestamps: true });

const MockInterviewSchema = new Schema<IMockInterview>({
  studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  role: { type: String, required: true },
  transcript: [
    {
      question: { type: String, required: true },
      answer: { type: String, required: true },
      score: { type: Number, required: true },
      feedback: { type: String, required: true }
    }
  ],
  overallScore: { type: Number, default: 0 },
  overallFeedback: { type: String, default: '' }
}, { timestamps: true });

export const PlacementJob = mongoose.model<IPlacementJob>('PlacementJob', PlacementJobSchema);
export const InterviewExperience = mongoose.model<IInterviewExperience>('InterviewExperience', InterviewExperienceSchema);
export const MockInterview = mongoose.model<IMockInterview>('MockInterview', MockInterviewSchema);
