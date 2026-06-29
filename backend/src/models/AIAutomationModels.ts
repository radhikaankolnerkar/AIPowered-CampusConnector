import mongoose, { Schema, Document } from 'mongoose';

// 1. Centralized Notifications
export interface INotification extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  content: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'emergency';
  priority: 'low' | 'medium' | 'high' | 'critical';
  isRead: boolean;
  isBookmarked: boolean;
  isMuted: boolean;
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  content: { type: String, required: true },
  type: { type: String, enum: ['info', 'success', 'warning', 'error', 'emergency'], default: 'info' },
  priority: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
  isRead: { type: Boolean, default: false },
  isBookmarked: { type: Boolean, default: false },
  isMuted: { type: Boolean, default: false }
}, { timestamps: true });

// 2. Communication Logs (Email, SMS, WhatsApp)
export interface IEmailLog extends Document {
  userId: mongoose.Types.ObjectId;
  templateName: string;
  email: string;
  status: 'success' | 'failed';
  errorDetails?: string;
  createdAt: Date;
}

const EmailLogSchema = new Schema<IEmailLog>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  templateName: { type: String, required: true },
  email: { type: String, required: true },
  status: { type: String, enum: ['success', 'failed'], required: true },
  errorDetails: { type: String }
}, { timestamps: true });

export interface ISMSLog extends Document {
  userId: mongoose.Types.ObjectId;
  phoneNumber: string;
  content: string;
  status: 'success' | 'failed';
  createdAt: Date;
}

const SMSLogSchema = new Schema<ISMSLog>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  phoneNumber: { type: String, required: true },
  content: { type: String, required: true },
  status: { type: String, enum: ['success', 'failed'], required: true }
}, { timestamps: true });

export interface IWhatsAppLog extends Document {
  userId: mongoose.Types.ObjectId;
  phoneNumber: string;
  content: string;
  status: 'success' | 'failed';
  createdAt: Date;
}

const WhatsAppLogSchema = new Schema<IWhatsAppLog>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  phoneNumber: { type: String, required: true },
  content: { type: String, required: true },
  status: { type: String, enum: ['success', 'failed'], required: true }
}, { timestamps: true });

// 3. AI Resumes and Versions
export interface IResume extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  details: any; // Nested experience, achievements, etc.
  atsScore: number;
  missingKeywords: string[];
  createdAt: Date;
}

const ResumeSchema = new Schema<IResume>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, default: 'My Resume' },
  details: { type: Schema.Types.Mixed, default: {} },
  atsScore: { type: Number, default: 0 },
  missingKeywords: [{ type: String }]
}, { timestamps: true });

export interface IResumeVersion extends Document {
  resumeId: mongoose.Types.ObjectId;
  version: number;
  details: any;
  atsScore: number;
  createdAt: Date;
}

const ResumeVersionSchema = new Schema<IResumeVersion>({
  resumeId: { type: Schema.Types.ObjectId, ref: 'Resume', required: true },
  version: { type: Number, required: true },
  details: { type: Schema.Types.Mixed, required: true },
  atsScore: { type: Number, default: 0 }
}, { timestamps: true });

// 4. AI Mock Interviews Reports
export interface IInterviewReport extends Document {
  userId: mongoose.Types.ObjectId;
  role: string;
  difficulty: 'easy' | 'medium' | 'hard';
  company: string;
  overallScore: number;
  strengths: string[];
  weaknesses: string[];
  improvementPlan: string;
  qaList: Array<{ question: string; answer: string; feedback: string; score: number }>;
  createdAt: Date;
}

const InterviewReportSchema = new Schema<IInterviewReport>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  role: { type: String, required: true },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  company: { type: String, default: 'General' },
  overallScore: { type: Number, default: 0 },
  strengths: [{ type: String }],
  weaknesses: [{ type: String }],
  improvementPlan: { type: String, default: '' },
  qaList: [
    {
      question: { type: String, required: true },
      answer: { type: String, required: true },
      feedback: { type: String, required: true },
      score: { type: Number, required: true }
    }
  ]
}, { timestamps: true });

// 5. Automation Jobs Logs
export interface IAutomationLog extends Document {
  jobName: string;
  status: 'success' | 'failed';
  errorDetails?: string;
  executionTimeMs: number;
  createdAt: Date;
}

const AutomationLogSchema = new Schema<IAutomationLog>({
  jobName: { type: String, required: true },
  status: { type: String, enum: ['success', 'failed'], required: true },
  errorDetails: { type: String },
  executionTimeMs: { type: Number, required: true }
}, { timestamps: true });

export const Notification = mongoose.model<INotification>('CentralNotification', NotificationSchema);
export const EmailLog = mongoose.model<IEmailLog>('EmailLog', EmailLogSchema);
export const SMSLog = mongoose.model<ISMSLog>('SMSLog', SMSLogSchema);
export const WhatsAppLog = mongoose.model<IWhatsAppLog>('WhatsAppLog', WhatsAppLogSchema);
export const Resume = mongoose.model<IResume>('Resume', ResumeSchema);
export const ResumeVersion = mongoose.model<IResumeVersion>('ResumeVersion', ResumeVersionSchema);
export const InterviewReport = mongoose.model<IInterviewReport>('InterviewReport', InterviewReportSchema);
export const AutomationLog = mongoose.model<IAutomationLog>('AutomationLog', AutomationLogSchema);
