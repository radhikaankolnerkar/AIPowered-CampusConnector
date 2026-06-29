import { generateAIResponse } from '../aiService';

export const parseSemanticSearch = async (query: string): Promise<string> => {
  const prompt = `Analyze the student search query: "${query}"`;

  const systemInstruction = `You are a search query parser. Extract the core academic intent of the search query and return a flat list of related search keywords, categories, and subjects.
  Examples:
  "Java notes" -> "Java programming, OOP, notes, CSE"
  "tomorrow exam" -> "exam, timetable, midterm, test"
  
  Only output the comma-separated list of keywords, nothing else.`;

  return generateAIResponse(prompt, systemInstruction);
};
