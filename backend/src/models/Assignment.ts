import mongoose, { Schema, Document } from 'mongoose';

export interface IAssignment extends Document {
  title: string;
  description: string;
  department: string;
  subject: string;
  batch: string;
  deadline: Date;
  maxMarks: number;
  attachments: string[]; // File URLs
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface ISubmission extends Document {
  assignmentId: mongoose.Types.ObjectId;
  studentId: mongoose.Types.ObjectId;
  submissionText?: string;
  fileUrl: string; // PDF link
  submittedAt: Date;
  marksAwarded?: number;
  feedback?: string;
  isLate: boolean;
}

const AssignmentSchema = new Schema<IAssignment>({
  title: { type: String, required: true },
  description: { type: String, required: true },
  department: { type: String, required: true },
  subject: { type: String, required: true },
  batch: { type: String, required: true },
  deadline: { type: Date, required: true },
  maxMarks: { type: Number, required: true },
  attachments: [{ type: String }],
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

const SubmissionSchema = new Schema<ISubmission>({
  assignmentId: { type: Schema.Types.ObjectId, ref: 'Assignment', required: true },
  studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  submissionText: { type: String },
  fileUrl: { type: String, required: true },
  submittedAt: { type: Date, default: Date.now },
  marksAwarded: { type: Number },
  feedback: { type: String },
  isLate: { type: Boolean, default: false }
}, { timestamps: true });

export const Assignment = mongoose.model<IAssignment>('Assignment', AssignmentSchema);
export const Submission = mongoose.model<ISubmission>('Submission', SubmissionSchema);
