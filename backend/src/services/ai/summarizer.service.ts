import { generateAIResponse } from '../aiService';

export const summarizeLectureNotes = async (content: string, fileName: string): Promise<string> => {
  const prompt = `Please review and summarize the following lecture notes/document text from file "${fileName}":
  
  "${content.slice(0, 8000)}"`; // Safeguard token limits

  const systemInstruction = `You are an expert Academic Editor. Generate a structured lecture summary in markdown containing:
  1. # Executive Summary (with Difficulty Level & Estimated Reading Time)
  2. ## Key Bullet Points & Concepts
  3. ## Important Definitions & Formulas
  4. ## Practice MCQs & Viva Questions (with answers)
  5. ## Revision Mind Map (structured indentation text diagram)
  
  Keep explanations clear and highly educational.`;

  return generateAIResponse(prompt, systemInstruction);
};
