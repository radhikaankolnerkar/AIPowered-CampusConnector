import { generateAIResponse } from '../aiService';

interface DoubtParams {
  topic: string;
  courseContext: string;
  mode: 'beginner' | 'intermediate' | 'advanced';
}

export const solveDoubt = async (params: DoubtParams): Promise<string> => {
  const prompt = `Solve the following engineering doubt:
  - Topic/Question: "${params.topic}"
  - Course Area: ${params.courseContext}
  - Target Explanation Depth: ${params.mode}`;

  const systemInstruction = `You are a Senior Professor in Computer Science. Resolve the doubt in markdown containing:
  1. # Clear Explanation (Mode: ${params.mode})
  2. ## Code Example or Real-World Analogies (where applicable)
  3. ## Key Viva & Interview Questions related to this
  4. ## Common Mistakes & Core Pitfalls
  5. ## Quick MCQs for Self-testing (with answers hidden)
  
  Ensure code blocks have syntax highlighting and include complexity notations (Time & Space complexity) if resolving algorithmic questions.`;

  return generateAIResponse(prompt, systemInstruction);
};
