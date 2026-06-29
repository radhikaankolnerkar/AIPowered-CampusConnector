import { generateAIResponse } from '../../services/aiService';
import { PROMPT_TEMPLATES } from '../prompts/promptTemplates';

export class GeminiService {
  static async chat(prompt: string, context: string): Promise<string> {
    const system = `${PROMPT_TEMPLATES.SYSTEM_INSTRUCTION}\nUser Context:\n${context}`;
    return generateAIResponse(prompt, system);
  }

  static async summarize(text: string, fileName: string): Promise<string> {
    const prompt = PROMPT_TEMPLATES.SUMMARIZER_PROMPT
      .replace('{fileName}', fileName);
    return generateAIResponse(`${prompt}\nDocument:\n${text}`, PROMPT_TEMPLATES.SYSTEM_INSTRUCTION);
  }

  static async generateStudyPlan(params: { 
    subjects: string[]; 
    examDate: string; 
    studyHoursPerDay: number; 
    weakSubjects: string[]; 
    strongSubjects: string[]; 
    targetCGPA: number; 
  }): Promise<string> {
    const prompt = PROMPT_TEMPLATES.STUDY_PLANNER_PROMPT
      .replace('{subjects}', params.subjects.join(', '))
      .replace('{examDate}', params.examDate)
      .replace('{hours}', params.studyHoursPerDay.toString())
      .replace('{weakSubjects}', params.weakSubjects.join(', '))
      .replace('{targetCGPA}', params.targetCGPA.toString());
    return generateAIResponse(prompt, PROMPT_TEMPLATES.SYSTEM_INSTRUCTION);
  }

  static async generateMCQs(subject: string): Promise<string> {
    const prompt = `Generate 5 multiple-choice questions for subject: ${subject} with options and correct answers.`;
    return generateAIResponse(prompt, PROMPT_TEMPLATES.SYSTEM_INSTRUCTION);
  }

  static async generateViva(subject: string): Promise<string> {
    const prompt = `Generate 5 viva/interview questions for subject: ${subject} with model answers.`;
    return generateAIResponse(prompt, PROMPT_TEMPLATES.SYSTEM_INSTRUCTION);
  }

  static async recommendResources(params: {
    department: string;
    semester: number;
    cgpa: number;
    weakSubjects?: string[];
    skills?: string[];
  }): Promise<string> {
    const prompt = `Generate personalized notes, books, projects, and hackathons resources for:
    - Dept: ${params.department}
    - Sem: ${params.semester}
    - CGPA: ${params.cgpa}
    - Weak subjects: ${params.weakSubjects?.join(', ') || 'None'}
    - Skills: ${params.skills?.join(', ') || 'None'}`;
    return generateAIResponse(prompt, PROMPT_TEMPLATES.SYSTEM_INSTRUCTION);
  }

  static async explainCode(code: string, language: string): Promise<string> {
    const prompt = PROMPT_TEMPLATES.PROGRAMMING_PROMPT
      .replace('{language}', language);
    return generateAIResponse(`${prompt}\nCode to analyze:\n${code}`, PROMPT_TEMPLATES.SYSTEM_INSTRUCTION);
  }

  static async translate(text: string, lang: string): Promise<string> {
    const prompt = `Translate this to ${lang}:\n${text}`;
    return generateAIResponse(prompt, 'You are a translator. Translate exact text and maintain formatting.');
  }

  static async GenerateResume(resumeText: string): Promise<string> {
    const prompt = PROMPT_TEMPLATES.RESUME_PROMPT;
    return generateAIResponse(`${prompt}\nResume Text:\n${resumeText}`, PROMPT_TEMPLATES.SYSTEM_INSTRUCTION);
  }

  static async EvaluateInterview(question: string, answer: string): Promise<string> {
    const prompt = PROMPT_TEMPLATES.INTERVIEW_EVAL_PROMPT
      .replace('{question}', question)
      .replace('{answer}', answer);
    return generateAIResponse(prompt, PROMPT_TEMPLATES.SYSTEM_INSTRUCTION);
  }

  static async GenerateInsights(studentData: {
    name: string;
    semester: number;
    department: string;
    attendance: number;
    pendingAssignments: number;
    weakSubjects: string[];
    strongSubjects: string[];
    placementStatus: string;
  }): Promise<string> {
    const prompt = `Generate a brief personalized status summary, current CGPA analysis, warnings for low attendance, and next steps for: ${JSON.stringify(studentData)}`;
    return generateAIResponse(prompt, PROMPT_TEMPLATES.SYSTEM_INSTRUCTION);
  }
}
