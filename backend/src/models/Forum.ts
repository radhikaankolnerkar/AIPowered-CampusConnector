import mongoose, { Schema, Document } from 'mongoose';

export interface IPost extends Document {
  title: string;
  content: string;
  author: mongoose.Types.ObjectId;
  likes: mongoose.Types.ObjectId[];
  tags: string[]; // Subject or Department tags
  isPinned: boolean;
  fileUrl?: string; // Images, PDF, Code
  fileType?: 'image' | 'pdf' | 'code' | 'text';
  aiModerationStatus: 'clean' | 'flagged' | 'pending';
  aiModerationReason?: string;
  isReported: boolean;
  views: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IComment extends Document {
  postId: mongoose.Types.ObjectId;
  author: mongoose.Types.ObjectId;
  content: string;
  likes: mongoose.Types.ObjectId[];
  replies: {
    author: mongoose.Types.ObjectId;
    content: string;
    createdAt: Date;
  }[];
  createdAt: Date;
}

export interface IBookmark extends Document {
  userId: mongoose.Types.ObjectId;
  postId: mongoose.Types.ObjectId;
}

export interface IReport extends Document {
  postId: mongoose.Types.ObjectId;
  reporterId: mongoose.Types.ObjectId;
  reason: string;
  status: 'pending' | 'resolved';
}

const PostSchema = new Schema<IPost>({
  title: { type: String, required: true },
  content: { type: String, required: true },
  author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  likes: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  tags: [{ type: String }],
  isPinned: { type: Boolean, default: false },
  fileUrl: { type: String },
  fileType: { type: String, enum: ['image', 'pdf', 'code', 'text'] },
  aiModerationStatus: { type: String, enum: ['clean', 'flagged', 'pending'], default: 'pending' },
  aiModerationReason: { type: String },
  isReported: { type: Boolean, default: false },
  views: { type: Number, default: 0 }
}, { timestamps: true });

const CommentSchema = new Schema<IComment>({
  postId: { type: Schema.Types.ObjectId, ref: 'Post', required: true },
  author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true },
  likes: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  replies: [
    {
      author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
      content: { type: String, required: true },
      createdAt: { type: Date, default: Date.now }
    }
  ]
}, { timestamps: true });

const BookmarkSchema = new Schema<IBookmark>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  postId: { type: Schema.Types.ObjectId, ref: 'Post', required: true }
}, { timestamps: true });
BookmarkSchema.index({ userId: 1, postId: 1 }, { unique: true });

const ReportSchema = new Schema<IReport>({
  postId: { type: Schema.Types.ObjectId, ref: 'Post', required: true },
  reporterId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  reason: { type: String, required: true },
  status: { type: String, enum: ['pending', 'resolved'], default: 'pending' }
}, { timestamps: true });

export const Post = mongoose.model<IPost>('Post', PostSchema);
export const Comment = mongoose.model<IComment>('Comment', CommentSchema);
export const Bookmark = mongoose.model<IBookmark>('Bookmark', BookmarkSchema);
export const Report = mongoose.model<IReport>('Report', ReportSchema);
