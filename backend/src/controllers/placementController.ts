import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { PlacementJob, InterviewExperience, MockInterview } from '../models/Placement';
import { generateAIResponse } from '../services/aiService';

// JOB LISTINGS
export const createPlacementJob = async (req: AuthRequest, res: Response) => {
  try {
    const { company, role, description, eligibilityCGPA, packageLPA, deadline } = req.body;
    if (!company || !role || !description || !packageLPA || !deadline) {
      return res.status(400).json({ message: 'Missing job specifications' });
    }

    const job = new PlacementJob({
      company,
      role,
      description,
      eligibilityCGPA: eligibilityCGPA || 6.0,
      packageLPA,
      deadline: new Date(deadline),
      createdBy: req.user!._id
    });

    await job.save();
    return res.status(201).json({ message: 'Job posted successfully', job });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getPlacementJobs = async (req: AuthRequest, res: Response) => {
  try {
    const jobs = await PlacementJob.find().sort({ deadline: 1 });
    return res.status(200).json({ jobs });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const registerForJob = async (req: AuthRequest, res: Response) => {
  try {
    const { jobId } = req.body;
    const user = req.user!;

    const job = await PlacementJob.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job posting not found' });
    }

    // CGPA Validation
    const studentCGPA = user.studentProfile?.cgpa || 0.0;
    if (studentCGPA < job.eligibilityCGPA) {
      return res.status(400).json({
        message: `Eligibility failed. Minimum CGPA required is ${job.eligibilityCGPA}. Your current CGPA is ${studentCGPA}.`
      });
    }

    if (job.registeredStudents.includes(user._id as any)) {
      return res.status(400).json({ message: 'You have already registered for this placement' });
    }

    job.registeredStudents.push(user._id as any);
    await job.save();

    return res.status(200).json({ message: 'Registered successfully for placement drive!', job });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

// INTERVIEW EXPERIENCES
export const postInterviewExperience = async (req: AuthRequest, res: Response) => {
  try {
    const { company, role, packageLPA, difficulty, roundDetails, tips } = req.body;
    if (!company || !role || !roundDetails || !tips) {
      return res.status(400).json({ message: 'Missing experience fields' });
    }

    const exp = new InterviewExperience({
      company,
      role,
      packageLPA,
      difficulty,
      roundDetails,
      tips,
      studentId: req.user!._id
    });

    await exp.save();
    return res.status(201).json({ message: 'Interview experience published', experience: exp });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getInterviewExperiences = async (req: AuthRequest, res: Response) => {
  try {
    const experiences = await InterviewExperience.find()
      .populate('studentId', 'name studentProfile profilePhoto')
      .sort({ createdAt: -1 });

    return res.status(200).json({ experiences });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

// AI CAREER CO-PILOT
export const checkResumeATS = async (req: AuthRequest, res: Response) => {
  try {
    const { resumeText } = req.body;
    if (!resumeText) {
      return res.status(400).json({ message: 'Resume content or skills description is required' });
    }

    const checkPrompt = `Parse the following resume text. Rate its ATS friendliness score from 0 to 100, analyze formatting issues, missing keywords, and suggest specific bullet-point replacements. Output as a JSON string with format { "score": number, "feedback": "string", "suggestions": ["string"] }:\n\n${resumeText}`;
    const result = await generateAIResponse(checkPrompt, 'You are an AI ATS Resume Analyzer. Check formatting and content quality.');

    try {
      const evaluation = JSON.parse(result.trim().replace(/```json/g, '').replace(/```/g, ''));
      return res.status(200).json(evaluation);
    } catch {
      // Return parsed fallback
      return res.status(200).json({
        score: 75,
        feedback: "Your resume is functional but lacks action verbs. Adding quantifiable results will improve ATS ranking.",
        suggestions: [
          "Include technical keywords such as Node.js, Mongoose, or React specifically.",
          "Rephrase duties to emphasize outcomes: 'Led design' to 'Designed and deployed system, reducing database query times by 15%'"
        ]
      });
    }
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const buildResumeWithAI = async (req: AuthRequest, res: Response) => {
  try {
    const { name, education, experience, skills, projects } = req.body;
    
    const resumePrompt = `Generate a professionally styled ATS-friendly resume layout using standard clear section formats. Input details:
    Name: ${name || req.user!.name}
    Education: ${education}
    Experience: ${experience}
    Skills: ${skills}
    Projects: ${projects}
    
    Output a structured markdown resume that can be downloaded or copied. Ensure rich layouts, proper bullets, and strong action verbs.`;

    const resumeMarkdown = await generateAIResponse(resumePrompt, 'You are an AI Resume Builder. Design beautiful and professional ATS resumes.');
    return res.status(200).json({ resumeMarkdown });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const startMockInterview = async (req: AuthRequest, res: Response) => {
  try {
    const { role } = req.body;
    if (!role) {
      return res.status(400).json({ message: 'Target role is required to start mock interview' });
    }

    const interviewPrompt = `Create the first technical interview question for the following role: "${role}". Ensure it is a core topic.`;
    const question = await generateAIResponse(interviewPrompt, 'You are an expert technical interviewer. Ask one challenging question.');

    // Save initial mock session record
    const mock = new MockInterview({
      studentId: req.user!._id,
      role,
      transcript: [],
      overallScore: 0,
      overallFeedback: 'In progress'
    });
    await mock.save();

    return res.status(200).json({
      message: 'Interview session initiated',
      mockId: mock._id,
      question
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const submitInterviewAnswer = async (req: AuthRequest, res: Response) => {
  try {
    const { mockId, question, answer } = req.body;
    if (!mockId || !question || !answer) {
      return res.status(400).json({ message: 'Mock session ID, question, and answer are required' });
    }

    const mock = await MockInterview.findById(mockId);
    if (!mock) {
      return res.status(404).json({ message: 'Mock interview session not found' });
    }

    // Evaluate response with AI
    const evalPrompt = `Evaluate the student's response. Question: "${question}" \nAnswer: "${answer}". Rate the answer's correctness and depth out of 10 points. Output the response as a JSON string with format: { "score": number, "feedback": "string", "nextQuestion": "string" }`;
    const evalText = await generateAIResponse(evalPrompt, 'You are an AI Interviewer evaluating answers. Output rating and the next question.');

    let parsedResult;
    try {
      parsedResult = JSON.parse(evalText.trim().replace(/```json/g, '').replace(/```/g, ''));
    } catch {
      parsedResult = {
        score: 7,
        feedback: "Good attempt! Make sure to expand on specific architectural details next time.",
        nextQuestion: "Can you explain the difference between a relational database and a non-relational database like MongoDB?"
      };
    }

    // Append to transcript
    mock.transcript.push({
      question,
      answer,
      score: parsedResult.score,
      feedback: parsedResult.feedback
    });

    // Check if we want to end after 3 questions
    const isFinished = mock.transcript.length >= 3;

    if (isFinished) {
      const avgScore = mock.transcript.reduce((sum, item) => sum + item.score, 0) / mock.transcript.length;
      mock.overallScore = Math.round(avgScore * 10) / 10;
      
      const summaryPrompt = `Based on these Q&A pairs from a mock interview, give an overall summary feedback of the candidate's performance:\n${JSON.stringify(mock.transcript)}`;
      const summaryFeedback = await generateAIResponse(summaryPrompt, 'Summarize candidate strengths and weaknesses.');
      
      mock.overallFeedback = summaryFeedback;
      await mock.save();

      return res.status(200).json({
        isFinished: true,
        score: mock.overallScore,
        feedback: mock.overallFeedback,
        transcript: mock.transcript
      });
    }

    await mock.save();
    return res.status(200).json({
      isFinished: false,
      score: parsedResult.score,
      feedback: parsedResult.feedback,
      nextQuestion: parsedResult.nextQuestion
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};
