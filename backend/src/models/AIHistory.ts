import mongoose, { Schema, Document } from 'mongoose';

export interface IAIHistory extends Document {
  userId: Schema.Types.ObjectId;
  feature: 'chatbot' | 'summarizer' | 'planner' | 'mock-interview' | 'resume-builder' | 'doubt-solver';
  prompt: string;
  response: string;
  createdAt: Date;
}

const AIHistorySchema = new Schema<IAIHistory>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  feature: { type: String, enum: ['chatbot', 'summarizer', 'planner', 'mock-interview', 'resume-builder', 'doubt-solver'], required: true },
  prompt: { type: String, required: true },
  response: { type: String, required: true }
}, { timestamps: true });

export const AIHistory = mongoose.model<IAIHistory>('AIHistory', AIHistorySchema);
