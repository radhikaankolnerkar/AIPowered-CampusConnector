import mongoose, { Schema, Document } from 'mongoose';

export interface IEvent extends Document {
  title: string;
  description: string;
  type: 'hackathon' | 'seminar' | 'workshop' | 'sports' | 'festival';
  date: Date;
  location: string;
  organizer: string;
  registeredStudents: {
    studentId: Schema.Types.ObjectId;
    qrCodeText: string;
    checkedIn: boolean;
    checkedInAt?: Date;
  }[];
  createdBy: Schema.Types.ObjectId;
}

const EventSchema = new Schema<IEvent>({
  title: { type: String, required: true },
  description: { type: String, required: true },
  type: { type: String, enum: ['hackathon', 'seminar', 'workshop', 'sports', 'festival'], required: true },
  date: { type: Date, required: true },
  location: { type: String, required: true },
  organizer: { type: String, required: true },
  registeredStudents: [
    {
      studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
      qrCodeText: { type: String, required: true },
      checkedIn: { type: Boolean, default: false },
      checkedInAt: { type: Date }
    }
  ],
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

export const Event = mongoose.model<IEvent>('Event', EventSchema);
