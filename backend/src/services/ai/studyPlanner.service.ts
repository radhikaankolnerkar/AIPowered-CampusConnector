import { generateAIResponse } from '../aiService';

interface StudyPlanParams {
  subjects: string[];
  examDate: string;
  studyHoursPerDay: number;
  weakSubjects: string[];
  strongSubjects: string[];
  targetCGPA: number;
  preferredStudyTime?: string;
  breakDuration?: number;
  learningStyle?: string;
  difficultyLevel?: string;
}

export const generateStudyPlan = async (params: StudyPlanParams): Promise<string> => {
  const prompt = `Generate a comprehensive study plan using these inputs:
  - Subjects: ${params.subjects.join(', ')}
  - Exam Date: ${params.examDate}
  - Study hours/day: ${params.studyHoursPerDay}
  - Weak Subjects: ${params.weakSubjects.join(', ') || 'None'}
  - Strong Subjects: ${params.strongSubjects.join(', ') || 'None'}
  - Target CGPA: ${params.targetCGPA}
  - Preferred Study Time: ${params.preferredStudyTime || 'Flexible'}
  - Break Duration: ${params.breakDuration || 10} minutes
  - Learning Style: ${params.learningStyle || 'Reading'}
  - Difficulty Preference: ${params.difficultyLevel || 'Medium'}`;

  const systemInstruction = `You are a certified Student Success Advisor. Create a detailed plan containing exactly three sections, separated by the delimiters as shown:

  === DAILY PLAN ===
  Include subjects, topics, estimated times, Pomodoro slot timetable, difficulty, and learning resources matching their style: ${params.learningStyle}.

  === WEEKLY PLAN ===
  Include target topics to complete, mock test schedules, and revision checkpoints.

  === MONTHLY PLAN ===
  Include monthly milestones, target completion estimations, and streaks suggestions.

  Format all sections in clean, readable Markdown, utilizing tables and lists.`;

  return generateAIResponse(prompt, systemInstruction);
};
