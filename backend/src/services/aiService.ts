import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from '../config/config';

// Initialize Gemini if key is provided
let genAI: GoogleGenerativeAI | null = null;
if (config.geminiApiKey) {
  try {
    genAI = new GoogleGenerativeAI(config.geminiApiKey);
    console.log('Gemini AI Engine Initialized.');
  } catch (error) {
    console.error('Failed to initialize Gemini AI Client:', error);
  }
} else {
  console.warn('GEMINI_API_KEY not found. AIPowered CampusConnector will use its Mock AI engine.');
}

/**
 * Call Gemini API using gemini-2.5-flash. Fallbacks to simulated responses if key is not configured.
 */
export const generateAIResponse = async (prompt: string, systemInstruction?: string): Promise<string> => {
  try {
    if (genAI) {
      const model = genAI.getGenerativeModel({
        model: 'gemini-2.5-flash',
        systemInstruction: systemInstruction || 'You are AIPowered CampusConnector, an intelligent college assistant. Help students and faculty with academic needs.'
      });

      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    }
  } catch (error) {
    console.error('Gemini API call failed, falling back to mock logic:', error);
  }

  // Fallback / Mock Engine
  return simulateMockAIResponse(prompt, systemInstruction);
};

/**
 * Simulated Smart Mock Response Generator
 */
function simulateMockAIResponse(prompt: string, systemInstruction?: string): string {
  const query = prompt.toLowerCase();

  if (query.includes('translate')) {
    return `[Mock Translated Notice]\n(Translation of original notice to preferred language)\n\n"Attention all students: The semester examinations will commence from July 10th. Make sure to complete your exam forms and submit them by July 2nd. Hall tickets will be issued from July 5th onwards."`;
  }

  if (query.includes('summarize notice') || (systemInstruction && systemInstruction.includes('summarize notice'))) {
    return `### 📢 Notice Summary
• **Core Event:** Semester examinations starting July 10th.
• **Key Deadline:** Complete and submit exam forms by July 2nd.
• **Action Required:** Collect hall tickets from your department head starting July 5th.
• **Policy:** 75% attendance is strictly required to receive the hall ticket.`;
  }

  if (query.includes('study plan') || query.includes('planner')) {
    return `## 📅 Personalized AI Study Plan
Based on your upcoming exams and study target of 4 hours daily:

### Phase 1: Core Subjects (Days 1-5)
*   **Database Management Systems (DBMS):** Focus on normalization, SQL queries, and transaction management (2 hours/day).
*   **Operating Systems (OS):** Focus on CPU scheduling algorithms, semaphores, and virtual memory (2 hours/day).

### Phase 2: Revision & Mock Tests (Days 6-8)
*   Solve past 3 years' question papers.
*   Take mini quiz tests on programming concepts.

### Study Tip 💡
Set a timer for 45 minutes of deep focus followed by a 15-minute break (Pomodoro Technique).`;
  }

  if (query.includes('resume') || query.includes('ats')) {
    return JSON.stringify({
      score: 82,
      feedback: "Your resume has a clean structure. However, it lacks quantitative impact. Try adding percentages or numbers to achievements.",
      suggestions: [
        "Change 'Responsible for writing unit tests' to 'Implemented unit tests using Jest, boosting test coverage by 24%'.",
        "Add key tech terms like 'REST API, CI/CD, MongoDB' in a dedicated skills section to pass ATS filters."
      ]
    }, null, 2);
  }

  if (query.includes('mock interview') || query.includes('interview practice') || query.includes('question') && query.includes('interview')) {
    return `### 👔 AI Mock Interview Panel
**Question:** Explain the difference between process and thread in an Operating System.

*Please write your answer below, and I will evaluate your knowledge, assign a score (out of 10), and give you feedback.*`;
  }

  if (query.includes('evaluate answer') || query.includes('user answer')) {
    return JSON.stringify({
      score: 8,
      feedback: "Good explanation! You correctly pointed out that a process runs in its own memory space whereas threads share memory within the same process. You could also mention context switching costs for extra points.",
      nextQuestion: "Excellent. Let's move on. What is a deadlock and what are the four necessary conditions to cause it?"
    }, null, 2);
  }

  if (query.includes('dbms') || query.includes('database')) {
    return `### 🗄️ Database Management Systems (DBMS) - Doubt Resolution
In DBMS, **Normalization** is the process of organizing data to minimize redundancy.
*   **1NF (First Normal Form):** Every cell must contain atomic values (no multiple values/groups).
*   **2NF:** Must be in 1NF and have no partial dependencies (every non-prime attribute must depend on the whole primary key).
*   **3NF:** Must be in 2NF and have no transitive dependencies (non-prime attributes shouldn't depend on other non-prime attributes).`;
  }

  if (query.includes('dsa') || query.includes('programming') || query.includes('binary search') || query.includes('sorting')) {
    return `### 💻 DSA Doubt Solver - Binary Search
**Binary Search** is an efficient O(log N) algorithm to find an element in a *sorted* array.
Here is a quick Python snippet:
\`\`\`python
def binary_search(arr, target):
    low, high = 0, len(arr) - 1
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1
\`\`\`
*Ensure your array is sorted before applying binary search!*`;
  }

  if (query.includes('lecture') || query.includes('lecture summary') || query.includes('mcq')) {
    return `### 📝 Lecture Summarizer Output

#### Core Summary
This lecture covered the foundational layers of the **OSI Model**, specifically focusing on the Transport layer (TCP vs UDP) and the Network layer (Routing).

#### 💡 Important Points
*   TCP is connection-oriented and guarantees delivery (used for web traffic, emails).
*   UDP is connectionless and fast (used for video streaming, gaming).

#### 🗂️ Flashcards
1.  **Q:** Which OSI layer handles routing? / **A:** Network Layer.
2.  **Q:** What is the handshake mechanism in TCP? / **A:** 3-way handshake (SYN, SYN-ACK, ACK).

#### ❓ MCQs
1.  **Which protocol is connectionless?**
    *   a) TCP
    *   b) UDP (Correct)
    *   c) HTTP
    *   d) SMTP`;
  }

  // General Chatbot response
  return `Hi! I'm AIPowered CampusConnector, your smart academic assistant. I can help you with:
- Explaining technical topics (DBMS, OS, CN, DSA, Java, Python).
- Building customized study plans and timetables.
- Reviewing your resume and practicing mock interviews.
- Summarizing long lecture notes, PDFs, or official notices.

How can I help you learn today?`;
}
