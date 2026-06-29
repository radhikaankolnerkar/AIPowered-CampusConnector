import mongoose, { Schema, Document } from 'mongoose';

export interface ILostFound extends Document {
  title: string;
  description: string;
  status: 'lost' | 'found' | 'claimed';
  imageUrl?: string;
  locationSeen: string;
  contactEmail: string;
  contactPhone?: string;
  reportedBy: Schema.Types.ObjectId;
}

const LostFoundSchema = new Schema<ILostFound>({
  title: { type: String, required: true },
  description: { type: String, required: true },
  status: { type: String, enum: ['lost', 'found', 'claimed'], default: 'lost' },
  imageUrl: { type: String },
  locationSeen: { type: String, required: true },
  contactEmail: { type: String, required: true },
  contactPhone: { type: String },
  reportedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

export const LostFound = mongoose.model<ILostFound>('LostFound', LostFoundSchema);
