import mongoose, { Schema, Document } from 'mongoose';

export interface IChat extends Document {
  name?: string; // Group, Dept, or Batch name. Optional for 1-on-1 direct messages
  isGroup: boolean;
  type: 'direct' | 'group' | 'department' | 'batch';
  participants: mongoose.Types.ObjectId[];
  department?: string;
  batch?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IMessage extends Document {
  chatId: mongoose.Types.ObjectId;
  senderId: mongoose.Types.ObjectId;
  text?: string;
  fileUrl?: string; // Images, PDF, voice notes (.mp3/wav)
  fileType?: 'image' | 'pdf' | 'audio' | 'general';
  reactions: {
    userId: mongoose.Types.ObjectId;
    emoji: string;
  }[];
  readBy: mongoose.Types.ObjectId[];
  createdAt: Date;
}

const ChatSchema = new Schema<IChat>({
  name: { type: String },
  isGroup: { type: Boolean, default: false },
  type: { type: String, enum: ['direct', 'group', 'department', 'batch'], required: true },
  participants: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  department: { type: String },
  batch: { type: String }
}, { timestamps: true });

const MessageSchema = new Schema<IMessage>({
  chatId: { type: Schema.Types.ObjectId, ref: 'Chat', required: true },
  senderId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String },
  fileUrl: { type: String },
  fileType: { type: String, enum: ['image', 'pdf', 'audio', 'general'] },
  reactions: [
    {
      userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
      emoji: { type: String, required: true }
    }
  ],
  readBy: [{ type: Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true });

export const Chat = mongoose.model<IChat>('Chat', ChatSchema);
export const Message = mongoose.model<IMessage>('Message', MessageSchema);
