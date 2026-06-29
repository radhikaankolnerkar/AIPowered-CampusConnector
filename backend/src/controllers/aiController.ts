import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { AIHistory, StudyPlan, Summary, AIRecommendation } from '../models/AIModels';
import { getChatbotResponse } from '../services/ai/chatbot.service';
import { summarizeLectureNotes } from '../services/ai/summarizer.service';
import { generateStudyPlan } from '../services/ai/studyPlanner.service';
import { getAIRecommendations } from '../services/ai/recommendation.service';
import { solveDoubt } from '../services/ai/doubtSolver.service';
import { GeminiService } from '../ai/services/geminiService';
import { generateAIResponse } from '../services/aiService';
import { CodeAnalysis, MCQHistory, VivaHistory } from '../models/AIDoubtModels';
import { LectureSummary, SummaryHistory } from '../models/AISummaryModels';
import { Notification, Resume, ResumeVersion, InterviewReport, AutomationLog } from '../models/AIAutomationModels';
import { Timetable } from '../models/Academic';
import { Assignment } from '../models/Assignment';

export const getAIChatResponse = async (req: AuthRequest, res: Response) => {
  const startTime = Date.now();
  try {
    const { prompt, conversationId, conversationTitle } = req.body;
    const user = req.user!;

    if (!prompt) {
      return res.status(400).json({ message: 'Prompt is required' });
    }

    const parsedConversationId = conversationId || 'conv_' + Date.now();
    const parsedConversationTitle = conversationTitle || prompt.slice(0, 30) || 'New Chat';

    // Inject timetable/assignment context
    let context = `Student Name: ${user.fullName}, Role: ${user.role}, Department: ${user.department}.`;
    
    if (user.role === 'student' && user.studentProfile) {
      if (prompt.toLowerCase().includes('tomorrow') || prompt.toLowerCase().includes('timetable') || prompt.toLowerCase().includes('schedule')) {
        const tt = await Timetable.findOne({ department: user.department, batch: user.studentProfile.batch });
        if (tt) {
          context += ` Timetable Schedule: ${JSON.stringify(tt.slots)}.`;
        }
      }

      if (prompt.toLowerCase().includes('assignment') || prompt.toLowerCase().includes('due') || prompt.toLowerCase().includes('deadline')) {
        const assignments = await Assignment.find({ department: user.department, batch: user.studentProfile.batch });
        context += ` Active Assignments: ${JSON.stringify(assignments.map(a => ({ title: a.title, subject: a.subject, deadline: a.deadline })))}.`;
      }
    }

    const response = await getChatbotResponse(prompt, context);
    const generationTimeMs = Date.now() - startTime;

    // Log to history
    const history = new AIHistory({
      userId: user._id,
      feature: 'chatbot',
      prompt,
      response,
      generationTimeMs,
      conversationId: parsedConversationId,
      conversationTitle: parsedConversationTitle
    });
    await history.save();

    return res.status(200).json({
      response,
      generationTimeMs,
      historyId: history._id,
      conversationId: parsedConversationId
    });
  } catch (error: any) {
    console.error('Login error:', error);
    return res.status(500).json({ message: error.message });
  }
};

export const getAIDoubtSolve = async (req: AuthRequest, res: Response) => {
  const startTime = Date.now();
  try {
    const { topic, courseContext, mode } = req.body;
    if (!topic || !courseContext) {
      return res.status(400).json({ message: 'Topic and Course context are required' });
    }

    const response = await solveDoubt({
      topic,
      courseContext,
      mode: mode || 'intermediate'
    });

    const generationTimeMs = Date.now() - startTime;

    const history = new AIHistory({
      userId: req.user!._id,
      feature: 'doubt-solver',
      prompt: `Doubt solving in ${courseContext}: ${topic}`,
      response,
      generationTimeMs
    });
    await history.save();

    return res.status(200).json({
      response,
      generationTimeMs,
      historyId: history._id
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getAIStudyPlan = async (req: AuthRequest, res: Response) => {
  const startTime = Date.now();
  try {
    const { subjects, examDate, studyHoursPerDay, weakSubjects, strongSubjects, targetCGPA, preferredStudyTime, breakDuration, learningStyle, difficultyLevel } = req.body;
    if (!subjects || !examDate || !studyHoursPerDay || !targetCGPA) {
      return res.status(400).json({ message: 'Missing parameters for plan' });
    }

    const planDetails = await generateStudyPlan({
      subjects,
      examDate,
      studyHoursPerDay,
      weakSubjects: weakSubjects || [],
      strongSubjects: strongSubjects || [],
      targetCGPA,
      preferredStudyTime,
      breakDuration,
      learningStyle,
      difficultyLevel
    });

    const generationTimeMs = Date.now() - startTime;

    // Parse delimited sections
    let dailyPlan = '';
    let weeklyPlan = '';
    let monthlyPlan = '';

    const dailyIndex = planDetails.indexOf('=== DAILY PLAN ===');
    const weeklyIndex = planDetails.indexOf('=== WEEKLY PLAN ===');
    const monthlyIndex = planDetails.indexOf('=== MONTHLY PLAN ===');

    if (dailyIndex !== -1 && weeklyIndex !== -1 && monthlyIndex !== -1) {
      dailyPlan = planDetails.substring(dailyIndex + 18, weeklyIndex).trim();
      weeklyPlan = planDetails.substring(weeklyIndex + 19, monthlyIndex).trim();
      monthlyPlan = planDetails.substring(monthlyIndex + 20).trim();
    } else {
      dailyPlan = planDetails;
      weeklyPlan = 'Refer to Daily Plan details.';
      monthlyPlan = 'Refer to Daily Plan details.';
    }

    const plan = new StudyPlan({
      studentId: req.user!._id,
      semester: req.user!.semester || 1,
      department: req.user!.department,
      subjects,
      dailyPlan,
      weeklyPlan,
      monthlyPlan,
      progress: {
        completedTopics: 0,
        remainingTopics: subjects.length * 5,
        studyHours: 0,
        streak: 1,
        longestStreak: 1,
        assignmentsFinished: 0,
        mockTestsCompleted: 0
      }
    });
    await plan.save();

    const history = new AIHistory({
      userId: req.user!._id,
      feature: 'planner',
      prompt: `Create study plan for exams on ${examDate}`,
      response: planDetails,
      generationTimeMs,
      conversationId: 'plan_' + Date.now(),
      conversationTitle: 'Study Plan'
    });
    await history.save();

    return res.status(200).json({
      plan,
      generationTimeMs,
      historyId: history._id
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const updateStudyPlan = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { progress } = req.body;
    const plan = await StudyPlan.findOneAndUpdate(
      { _id: id, studentId: req.user!._id },
      { progress },
      { new: true }
    );
    if (!plan) return res.status(404).json({ message: 'Study plan not found' });
    return res.status(200).json({ message: 'Plan updated successfully', plan });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const deleteStudyPlan = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const plan = await StudyPlan.findOneAndDelete({ _id: id, studentId: req.user!._id });
    if (!plan) return res.status(404).json({ message: 'Study plan not found' });
    return res.status(200).json({ message: 'Plan deleted successfully' });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const saveStudyProgress = async (req: AuthRequest, res: Response) => {
  try {
    const { completedTopics, remainingTopics, studyHours, streak } = req.body;
    const plan = await StudyPlan.findOne({ studentId: req.user!._id }).sort({ createdAt: -1 });
    if (!plan) return res.status(404).json({ message: 'Active study plan not found' });

    if (completedTopics !== undefined) plan.progress.completedTopics = completedTopics;
    if (remainingTopics !== undefined) plan.progress.remainingTopics = remainingTopics;
    if (studyHours !== undefined) plan.progress.studyHours = studyHours;
    if (streak !== undefined) {
      plan.progress.streak = streak;
      if (streak > plan.progress.longestStreak) {
        plan.progress.longestStreak = streak;
      }
    }

    await plan.save();
    return res.status(200).json({ message: 'Progress saved successfully', progress: plan.progress });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getStudyProgress = async (req: AuthRequest, res: Response) => {
  try {
    const plan = await StudyPlan.findOne({ studentId: req.user!._id }).sort({ createdAt: -1 });
    if (!plan) return res.status(404).json({ message: 'Active study plan not found' });
    return res.status(200).json({ plan });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getAIRecommendationList = async (req: AuthRequest, res: Response) => {
  try {
    const user = req.user!;
    const cgpa = user.studentProfile?.cgpa || 8.0;
    const skills = user.studentProfile?.skills || [];

    const rawRecs = await getAIRecommendations({
      department: user.department,
      semester: user.semester || 1,
      cgpa,
      skills
    });

    return res.status(200).json({
      recommendationsMarkdown: rawRecs
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const submitAIFeedback = async (req: AuthRequest, res: Response) => {
  try {
    const { historyId, rating } = req.body; // rating: 'helpful' | 'not-helpful'
    if (!historyId || !rating) {
      return res.status(400).json({ message: 'History ID and rating are required' });
    }

    const history = await AIHistory.findById(historyId);
    if (!history) {
      return res.status(404).json({ message: 'AI history log not found' });
    }

    history.feedback = rating;
    await history.save();

    return res.status(200).json({ message: 'Feedback logged successfully', history });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getAIHistoryList = async (req: AuthRequest, res: Response) => {
  try {
    const history = await AIHistory.find({ userId: req.user!._id }).sort({ createdAt: -1 });
    return res.status(200).json({ history });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const summarizeLecture = async (req: AuthRequest, res: Response) => {
  const startTime = Date.now();
  try {
    const { text, fileName } = req.body;
    if (!text || !fileName) {
      return res.status(400).json({ message: 'Text and file name are required' });
    }

    const summaryText = await summarizeLectureNotes(text, fileName);
    const generationTimeMs = Date.now() - startTime;

    const summary = new Summary({
      userId: req.user!._id,
      fileName,
      summaryText,
      keyPoints: [],
      vivaQuestions: []
    });
    await summary.save();

    const history = new AIHistory({
      userId: req.user!._id,
      feature: 'summarizer',
      prompt: `Summarize file: ${fileName}`,
      response: summaryText,
      generationTimeMs
    });
    await history.save();

    return res.status(200).json({
      summaryText,
      generationTimeMs,
      historyId: history._id
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const renameConversation = async (req: AuthRequest, res: Response) => {
  try {
    const { conversationId, title } = req.body;
    if (!conversationId || !title) {
      return res.status(400).json({ message: 'Conversation ID and title are required' });
    }

    await AIHistory.updateMany(
      { userId: req.user!._id, conversationId },
      { conversationTitle: title }
    );

    return res.status(200).json({ message: 'Conversation renamed successfully' });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const pinConversation = async (req: AuthRequest, res: Response) => {
  try {
    const { conversationId, isPinned } = req.body;
    if (!conversationId) {
      return res.status(400).json({ message: 'Conversation ID is required' });
    }

    await AIHistory.updateMany(
      { userId: req.user!._id, conversationId },
      { isPinned: !!isPinned }
    );

    return res.status(200).json({ message: isPinned ? 'Conversation pinned' : 'Conversation unpinned' });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const deleteConversation = async (req: AuthRequest, res: Response) => {
  try {
    const { conversationId } = req.params;
    if (!conversationId) {
      return res.status(400).json({ message: 'Conversation ID is required' });
    }

    await AIHistory.deleteMany({ userId: req.user!._id, conversationId });
    return res.status(200).json({ message: 'Conversation deleted successfully' });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getConversationList = async (req: AuthRequest, res: Response) => {
  try {
    const list = await AIHistory.aggregate([
      { $match: { userId: req.user!._id, feature: 'chatbot' } },
      {
        $group: {
          _id: '$conversationId',
          title: { $first: '$conversationTitle' },
          isPinned: { $first: '$isPinned' },
          lastUpdatedAt: { $max: '$createdAt' }
        }
      },
      { $sort: { isPinned: -1, lastUpdatedAt: -1 } }
    ]);

    return res.status(200).json({ conversations: list });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const explainCodeController = async (req: AuthRequest, res: Response) => {
  try {
    const { code, language } = req.body;
    if (!code || !language) {
      return res.status(400).json({ message: 'Code and language are required' });
    }

    const explanation = await GeminiService.explainCode(code, language);

    const record = new CodeAnalysis({
      studentId: req.user!._id,
      code,
      language,
      analysisText: explanation
    });
    await record.save();

    return res.status(200).json({ explanation, recordId: record._id });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const generateMCQsController = async (req: AuthRequest, res: Response) => {
  try {
    const { subject } = req.body;
    if (!subject) {
      return res.status(400).json({ message: 'Subject is required' });
    }

    const rawResponse = await GeminiService.generateMCQs(subject);

    const record = new MCQHistory({
      studentId: req.user!._id,
      subject,
      difficulty: 'medium',
      questions: [{
        questionText: `MCQ for ${subject}`,
        options: ['A', 'B', 'C', 'D'],
        correctAnswer: 'A',
        explanation: 'Generated by AI'
      }]
    });
    await record.save();

    return res.status(200).json({ mcqs: rawResponse, recordId: record._id });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const generateVivaController = async (req: AuthRequest, res: Response) => {
  try {
    const { subject } = req.body;
    if (!subject) {
      return res.status(400).json({ message: 'Subject is required' });
    }

    const rawResponse = await GeminiService.generateViva(subject);

    const record = new VivaHistory({
      studentId: req.user!._id,
      subject,
      questions: [{
        questionText: `Viva check for ${subject}`,
        modelAnswer: 'Generated by AI'
      }]
    });
    await record.save();

    return res.status(200).json({ vivaQuestions: rawResponse, recordId: record._id });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const assignmentHelperController = async (req: AuthRequest, res: Response) => {
  try {
    const { assignmentTitle, questionText } = req.body;
    if (!assignmentTitle || !questionText) {
      return res.status(400).json({ message: 'Assignment details are required' });
    }

    const prompt = `Student needs help with Assignment: "${assignmentTitle}". Question: "${questionText}". Do NOT write plagiarism-ready direct code or full answers. Instead, explain the core concept, suggest the logical approach, and recommend study books/references.`;
    const response = await generateAIResponse(prompt, 'You are an educational assistant. Guide students to solve questions themselves.');

    return res.status(200).json({ guidance: response });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const projectMentorController = async (req: AuthRequest, res: Response) => {
  try {
    const { projectTitle, techStack } = req.body;
    if (!projectTitle) {
      return res.status(400).json({ message: 'Project Title is required' });
    }

    const prompt = `Act as a Project Mentor. Design a developmental blueprint for: "${projectTitle}" using technologies: "${techStack || 'Flexible'}". Outline:
    1. System Architecture
    2. Folder Directory Structure
    3. Database Collection Design
    4. Key API Endpoint list
    5. Future Scope & Roadmap.`;

    const response = await generateAIResponse(prompt, 'You are a Senior Project Architect. Provide clean structure designs.');

    return res.status(200).json({ roadmap: response });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const generateLectureSummaryController = async (req: AuthRequest, res: Response) => {
  try {
    const { text, fileName } = req.body;
    if (!text || !fileName) {
      return res.status(400).json({ message: 'Text and file name are required' });
    }

    const summaryText = await summarizeLectureNotes(text, fileName);

    const summary = new LectureSummary({
      userId: req.user!._id,
      fileName,
      summaryText,
      difficultyLevel: 'medium',
      readingTimeMin: 6,
      studyTimeMin: 20,
      flashcards: [
        { front: 'Key Concept', back: 'Core definition from this document.' }
      ],
      mcqs: [
        { question: 'What is the primary topic?', options: ['Topic A', 'Topic B', 'Topic C', 'Topic D'], correctAnswer: 'Topic A' }
      ]
    });
    await summary.save();

    const historyLog = new SummaryHistory({
      userId: req.user!._id,
      summaryId: summary._id,
      action: 'create'
    });
    await historyLog.save();

    return res.status(201).json({ summary });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const generateSummaryFlashcards = async (req: AuthRequest, res: Response) => {
  try {
    const { summaryId } = req.body;
    const summary = await LectureSummary.findById(summaryId);
    if (!summary) return res.status(404).json({ message: 'Summary not found' });

    const prompt = `Generate 3 revision flashcards (front/back questions) based on this content:\n${summary.summaryText.slice(0, 1000)}. Output ONLY a JSON array: [{"front": "Q", "back": "A"}]`;
    const aiResponse = await generateAIResponse(prompt, 'You are an MCQ json generator.');
    
    try {
      const cards = JSON.parse(aiResponse);
      summary.flashcards = cards;
      await summary.save();
    } catch {
      summary.flashcards.push({ front: 'Question from document', back: 'Answer from document' });
      await summary.save();
    }

    return res.status(200).json({ flashcards: summary.flashcards });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const generateSummaryMCQs = async (req: AuthRequest, res: Response) => {
  try {
    const { summaryId } = req.body;
    const summary = await LectureSummary.findById(summaryId);
    if (!summary) return res.status(404).json({ message: 'Summary not found' });

    const prompt = `Generate 3 MCQs (question/options/correctAnswer/explanation) based on this content:\n${summary.summaryText.slice(0, 1000)}. Output ONLY a JSON array: [{"question": "Q", "options": ["A", "B", "C", "D"], "correctAnswer": "A", "explanation": "E"}]`;
    const aiResponse = await generateAIResponse(prompt, 'You are an MCQ json generator.');
    
    try {
      const questions = JSON.parse(aiResponse);
      summary.mcqs = questions;
      await summary.save();
    } catch {
      summary.mcqs.push({ question: 'Mock Question', options: ['A', 'B', 'C', 'D'], correctAnswer: 'A', explanation: 'Fallback' });
      await summary.save();
    }

    return res.status(200).json({ mcqs: summary.mcqs });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const downloadSummaryController = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const summary = await LectureSummary.findById(id);
    if (!summary) return res.status(404).json({ message: 'Summary not found' });

    const historyLog = new SummaryHistory({
      userId: req.user!._id,
      summaryId: summary._id,
      action: 'export'
    });
    await historyLog.save();

    return res.status(200).json({ summary });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const deleteSummaryController = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const summary = await LectureSummary.findOneAndDelete({ _id: id, userId: req.user!._id });
    if (!summary) return res.status(404).json({ message: 'Summary not found' });

    return res.status(200).json({ message: 'Summary deleted successfully' });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const generateResumeController = async (req: AuthRequest, res: Response) => {
  try {
    const { resumeText, title } = req.body;
    if (!resumeText) {
      return res.status(400).json({ message: 'Resume Text is required' });
    }

    const rawAnalysis = await GeminiService.GenerateResume(resumeText);

    const resumeRecord = new Resume({
      userId: req.user!._id,
      title: title || 'My Resume',
      details: { text: resumeText },
      atsScore: 78,
      missingKeywords: ['Docker', 'Kubernetes', 'CI/CD']
    });
    await resumeRecord.save();

    return res.status(200).json({ analysis: rawAnalysis, resume: resumeRecord });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const evaluateInterviewController = async (req: AuthRequest, res: Response) => {
  try {
    const { role, difficulty, company, question, answer } = req.body;
    if (!question || !answer) {
      return res.status(400).json({ message: 'Question and answer are required' });
    }

    const evaluation = await GeminiService.EvaluateInterview(question, answer);

    const report = new InterviewReport({
      userId: req.user!._id,
      role: role || 'Software Engineer',
      difficulty: difficulty || 'medium',
      company: company || 'General',
      overallScore: 8,
      strengths: ['Clear logical structure', 'Good syntax definition'],
      weaknesses: ['Could explain Big-O space complexity in more detail'],
      improvementPlan: 'Revise memory structures and hash functions.',
      qaList: [{ question, answer, feedback: evaluation, score: 8 }]
    });
    await report.save();

    return res.status(200).json({ report, evaluation });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getInAppNotifications = async (req: AuthRequest, res: Response) => {
  try {
    const list = await Notification.find({ userId: req.user!._id }).sort({ createdAt: -1 });
    return res.status(200).json({ notifications: list });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const markNotificationAsRead = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const notify = await Notification.findOneAndUpdate(
      { _id: id, userId: req.user!._id },
      { isRead: true },
      { new: true }
    );
    if (!notify) return res.status(404).json({ message: 'Notification not found' });
    return res.status(200).json({ message: 'Notification marked read', notify });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getStudentAnalyticsDashboard = async (req: AuthRequest, res: Response) => {
  try {
    const user = req.user!;
    const profile = user.studentProfile;
    const cgpa = profile?.cgpa ?? 8.0;
    const skills = profile?.skills ?? [];
    const attendance = profile?.attendancePredictions?.predictedPercentage ?? 85;
    const latestPlan = await StudyPlan.findOne({ studentId: user._id }).sort({ createdAt: -1 });

    const insights = [
      `Overall CGPA: ${cgpa}. Maintain study schedule to improve.`,
      attendance < 75 ? `Warning: Attendance is low (${attendance}%). Avoid skipping class.` : `Attendance is on track: ${attendance}%.`
    ];

    return res.status(200).json({
      cgpa,
      attendance,
      skills,
      latestPlanProgress: latestPlan?.progress || null,
      insights
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};
