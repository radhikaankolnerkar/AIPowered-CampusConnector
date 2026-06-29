import mongoose, { Schema, Document } from 'mongoose';

export interface INotes extends Document {
  title: string;
  description: string;
  fileUrl: string; // PDF, PPT, DOC, Video URL
  fileType: 'pdf' | 'ppt' | 'doc' | 'video';
  uploadedBy: mongoose.Types.ObjectId;
  department: string;
  subject: string;
  ratings: {
    userId: mongoose.Types.ObjectId;
    rating: number; // 1 to 5
  }[];
  comments: {
    userId: mongoose.Types.ObjectId;
    comment: string;
    createdAt: Date;
  }[];
  views: number;
  downloadsCount: number;
  createdAt: Date;
}

const NotesSchema = new Schema<INotes>({
  title: { type: String, required: true },
  description: { type: String, required: true },
  fileUrl: { type: String, required: true },
  fileType: { type: String, enum: ['pdf', 'ppt', 'doc', 'video'], required: true },
  uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  department: { type: String, required: true },
  subject: { type: String, required: true },
  ratings: [
    {
      userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
      rating: { type: Number, min: 1, max: 5, required: true }
    }
  ],
  comments: [
    {
      userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
      comment: { type: String, required: true },
      createdAt: { type: Date, default: Date.now }
    }
  ],
  views: { type: Number, default: 0 },
  downloadsCount: { type: Number, default: 0 }
}, { timestamps: true });

export const Notes = mongoose.model<INotes>('Notes', NotesSchema);
