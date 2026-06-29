import mongoose, { Schema, Document } from 'mongoose';

export interface IDepartment extends Document {
  name: string;
  code: string;
  headOfDepartment?: string;
}

export interface ISubject extends Document {
  name: string;
  code: string;
  department: string;
  credits: number;
}

export interface ICourse extends Document {
  name: string;
  code: string;
  department: string;
  durationYears: number;
}

export interface ITimetableSlot {
  day: string; // "Monday", "Tuesday", etc.
  subject: string;
  faculty: string;
  startTime: string; // "09:00"
  endTime: string; // "10:00"
  room: string;
}

export interface ITimetable extends Document {
  department: string;
  batch: string; // e.g., "2023-2027"
  semester: number;
  slots: ITimetableSlot[];
  lastUpdatedBy: mongoose.Types.ObjectId;
}

const DepartmentSchema = new Schema<IDepartment>({
  name: { type: String, required: true, unique: true },
  code: { type: String, required: true, unique: true },
  headOfDepartment: { type: String }
});

const SubjectSchema = new Schema<ISubject>({
  name: { type: String, required: true },
  code: { type: String, required: true, unique: true },
  department: { type: String, required: true },
  credits: { type: Number, default: 3 }
});

const CourseSchema = new Schema<ICourse>({
  name: { type: String, required: true },
  code: { type: String, required: true, unique: true },
  department: { type: String, required: true },
  durationYears: { type: Number, default: 4 }
});

const TimetableSchema = new Schema<ITimetable>({
  department: { type: String, required: true },
  batch: { type: String, required: true },
  semester: { type: Number, required: true },
  slots: [
    {
      day: { type: String, required: true },
      subject: { type: String, required: true },
      faculty: { type: String, required: true },
      startTime: { type: String, required: true },
      endTime: { type: String, required: true },
      room: { type: String, required: true }
    }
  ],
  lastUpdatedBy: { type: Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

export const Department = mongoose.model<IDepartment>('Department', DepartmentSchema);
export const Subject = mongoose.model<ISubject>('Subject', SubjectSchema);
export const Course = mongoose.model<ICourse>('Course', CourseSchema);
export const Timetable = mongoose.model<ITimetable>('Timetable', TimetableSchema);
