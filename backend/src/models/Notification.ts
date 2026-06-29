import mongoose, { Schema, Document } from 'mongoose';

export interface INotification extends Document {
  recipientId: Schema.Types.ObjectId;
  title: string;
  body: string;
  type: 'assignment' | 'notice' | 'event' | 'chat' | 'grade' | 'general';
  isRead: boolean;
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>({
  recipientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  body: { type: String, required: true },
  type: { type: String, enum: ['assignment', 'notice', 'event', 'chat', 'grade', 'general'], default: 'general' },
  isRead: { type: Boolean, default: false }
}, { timestamps: true });

export const Notification = mongoose.model<INotification>('Notification', NotificationSchema);
