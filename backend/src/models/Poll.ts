import mongoose, { Schema, Document } from 'mongoose';

export interface IPoll extends Document {
  question: string;
  options: {
    text: string;
    voters: mongoose.Types.ObjectId[]; // Track user IDs directly for counts
  }[];
  createdBy: mongoose.Types.ObjectId;
  expiresAt: Date;
  createdAt: Date;
}

const PollSchema = new Schema<IPoll>({
  question: { type: String, required: true },
  options: [
    {
      text: { type: String, required: true },
      voters: [{ type: Schema.Types.ObjectId, ref: 'User' }]
    }
  ],
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  expiresAt: { type: Date, required: true }
}, { timestamps: true });

export const Poll = mongoose.model<IPoll>('Poll', PollSchema);
