import mongoose, { Schema, Document } from 'mongoose';

export interface INotice extends Document {
  title: string;
  content: string;
  roleAudience: ('student' | 'faculty' | 'admin')[];
  departmentAudience: string; // "All" or department name
  createdBy: mongoose.Types.ObjectId;
  aiSummary?: string;
  translations?: {
    [key: string]: string; // Language code (e.g. 'es', 'fr', 'hi') -> translated text
  };
  createdAt: Date;
  updatedAt: Date;
}

const NoticeSchema = new Schema<INotice>({
  title: { type: String, required: true },
  content: { type: String, required: true },
  roleAudience: [{ type: String, enum: ['student', 'faculty', 'admin'], default: ['student', 'faculty'] }],
  departmentAudience: { type: String, default: 'All' },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  aiSummary: { type: String },
  translations: { type: Map, of: String, default: {} }
}, { timestamps: true });

export const Notice = mongoose.model<INotice>('Notice', NoticeSchema);
