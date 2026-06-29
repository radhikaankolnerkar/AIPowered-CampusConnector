import { generateAIResponse } from '../aiService';

export const translateText = async (text: string, targetLanguage: string): Promise<string> => {
  const prompt = `Translate the following content to ${targetLanguage}:
  
  "${text}"`;

  const systemInstruction = `You are a professional translator. Translate the text exactly into ${targetLanguage} while maintaining the original tone, bullet structure, and markdown formatting. Return only the translated text.`;

  return generateAIResponse(prompt, systemInstruction);
};
