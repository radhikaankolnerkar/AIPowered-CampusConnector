import { generateAIResponse } from '../aiService';

interface RecommendationParams {
  department: string;
  semester: number;
  cgpa: number;
  weakSubjects?: string[];
  skills?: string[];
}

export const getAIRecommendations = async (params: RecommendationParams): Promise<string> => {
  const prompt = `Provide personalized study and career recommendations for:
  - Department: ${params.department}
  - Semester: ${params.semester}
  - Current CGPA: ${params.cgpa}
  - Weak Areas: ${params.weakSubjects?.join(', ') || 'None'}
  - Current Skills: ${params.skills?.join(', ') || 'None'}`;

  const systemInstruction = `You are CampusConnect recommendation engine. Analyze the input and output a structured JSON array or cleanly formatted Markdown containing recommendations with fields:
  - Title
  - Type (Resource, Project, Placement, Hackathon)
  - Priority (High, Medium, Low)
  - Difficulty
  - Estimated Time
  - Reason (Why we recommend this based on CGPA/Semester)
  
  Make recommendations realistic and highly motivating.`;

  return generateAIResponse(prompt, systemInstruction);
};
