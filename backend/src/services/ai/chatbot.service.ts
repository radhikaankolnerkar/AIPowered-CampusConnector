import { generateAIResponse } from '../aiService';

export const getChatbotResponse = async (prompt: string, context: string): Promise<string> => {
  const systemInstruction = `You are AIPowered CampusConnector, the personal college co-pilot.
  Academic & Timetable Context:
  ${context}
  
  Provide natural, professional, and student-friendly responses. Use structured Markdown, headings, lists, tables, or code snippets where helpful.`;
  
  return generateAIResponse(prompt, systemInstruction);
};
