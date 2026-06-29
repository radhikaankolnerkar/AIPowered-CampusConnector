import mongoose, { Schema, Document } from 'mongoose';

// 1. AI History (Includes feedback rating and execution time)
export interface IAIHistory extends Document {
  userId: mongoose.Types.ObjectId;
  feature: 'chatbot' | 'planner' | 'summarizer' | 'doubt-solver' | 'search';
  prompt: string;
  response: string;
  generationTimeMs: number;
  feedback?: 'helpful' | 'not-helpful';
  conversationId: string;
  conversationTitle: string;
  isPinned: boolean;
  createdAt: Date;
}

const AIHistorySchema = new Schema<IAIHistory>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  feature: { type: String, enum: ['chatbot', 'planner', 'summarizer', 'doubt-solver', 'search'], required: true },
  prompt: { type: String, required: true },
  response: { type: String, required: true },
  generationTimeMs: { type: Number, default: 0 },
  feedback: { type: String, enum: ['helpful', 'not-helpful'] },
  conversationId: { type: String, required: true, index: true },
  conversationTitle: { type: String, default: 'New Chat' },
  isPinned: { type: Boolean, default: false }
}, { timestamps: true });

// 2. AI Recommendations
export interface IAIRecommendation extends Document {
  userId: mongoose.Types.ObjectId;
  recommendations: Array<{
    type: string;
    title: string;
    reason: string;
    priority: 'low' | 'medium' | 'high';
    difficulty: string;
    estimatedTime: string;
  }>;
  createdAt: Date;
}

const AIRecommendationSchema = new Schema<IAIRecommendation>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  recommendations: [
    {
      type: { type: String, required: true },
      title: { type: String, required: true },
      reason: { type: String, required: true },
      priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
      difficulty: { type: String },
      estimatedTime: { type: String }
    }
  ]
}, { timestamps: true });

// 3. AI Study Plans
export interface IStudyPlan extends Document {
  studentId: mongoose.Types.ObjectId;
  semester: number;
  department: string;
  subjects: string[];
  dailyPlan: string;   // AI Markdown Output
  weeklyPlan: string;  // AI Markdown Output
  monthlyPlan: string; // AI Markdown Output
  progress: {
    completedTopics: number;
    remainingTopics: number;
    studyHours: number;
    streak: number;
    longestStreak: number;
    assignmentsFinished: number;
    mockTestsCompleted: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

const StudyPlanSchema = new Schema<IStudyPlan>({
  studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  semester: { type: Number, required: true },
  department: { type: String, required: true },
  subjects: [{ type: String }],
  dailyPlan: { type: String, required: true },
  weeklyPlan: { type: String, required: true },
  monthlyPlan: { type: String, required: true },
  progress: {
    completedTopics: { type: Number, default: 0 },
    remainingTopics: { type: Number, default: 10 },
    studyHours: { type: Number, default: 0 },
    streak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
    assignmentsFinished: { type: Number, default: 0 },
    mockTestsCompleted: { type: Number, default: 0 }
  }
}, { timestamps: true });

// 4. Summaries
export interface ISummary extends Document {
  userId: mongoose.Types.ObjectId;
  fileName: string;
  summaryText: string;
  keyPoints: string[];
  vivaQuestions: string[];
  createdAt: Date;
}

const SummarySchema = new Schema<ISummary>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  fileName: { type: String, required: true },
  summaryText: { type: String, required: true },
  keyPoints: [{ type: String }],
  vivaQuestions: [{ type: String }]
}, { timestamps: true });

// Export Models
export const AIHistory = mongoose.model<IAIHistory>('AIHistory', AIHistorySchema);
export const AIRecommendation = mongoose.model<IAIRecommendation>('AIRecommendation', AIRecommendationSchema);
export const StudyPlan = mongoose.model<IStudyPlan>('StudyPlan', StudyPlanSchema);
export const Summary = mongoose.model<ISummary>('Summary', SummarySchema);
