import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Notes } from '../models/Notes';
import { generateAIResponse } from '../services/aiService';

export const uploadNotes = async (req: AuthRequest, res: Response) => {
  try {
    const { title, description, fileUrl, fileType, department, subject } = req.body;
    if (!title || !description || !fileUrl || !fileType || !department || !subject) {
      return res.status(400).json({ message: 'Missing required note library details' });
    }

    const note = new Notes({
      title,
      description,
      fileUrl,
      fileType,
      department,
      subject,
      uploadedBy: req.user!._id,
      ratings: [],
      comments: []
    });

    await note.save();
    return res.status(201).json({ message: 'Note uploaded to library successfully', note });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getNotes = async (req: AuthRequest, res: Response) => {
  try {
    const { search, department, subject, fileType } = req.query;
    const query: any = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    if (department) {
      query.department = department;
    }

    if (subject) {
      query.subject = subject;
    }

    if (fileType) {
      query.fileType = fileType;
    }

    const notes = await Notes.find(query)
      .populate('uploadedBy', 'name role profilePhoto')
      .sort({ createdAt: -1 });

    const notesData = notes.map(n => {
      const avg = n.ratings.length > 0
        ? n.ratings.reduce((sum, r) => sum + r.rating, 0) / n.ratings.length
        : 0;
      return {
        ...n.toObject(),
        averageRating: Math.round(avg * 10) / 10,
        ratingsCount: n.ratings.length
      };
    });

    return res.status(200).json({ notes: notesData });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const rateNotes = async (req: AuthRequest, res: Response) => {
  try {
    const { noteId, rating } = req.body;
    if (!noteId || rating === undefined) {
      return res.status(400).json({ message: 'Note ID and rating are required' });
    }

    const note = await Notes.findById(noteId);
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    // Check if user already rated
    const existingIndex = note.ratings.findIndex(r => r.userId.toString() === req.user!._id.toString());
    if (existingIndex > -1) {
      note.ratings[existingIndex].rating = rating;
    } else {
      note.ratings.push({ userId: req.user!._id as any, rating });
    }

    await note.save();
    return res.status(200).json({ message: 'Note rated successfully' });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const commentNotes = async (req: AuthRequest, res: Response) => {
  try {
    const { noteId, comment } = req.body;
    if (!noteId || !comment) {
      return res.status(400).json({ message: 'Note ID and comment text are required' });
    }

    const note = await Notes.findById(noteId);
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    note.comments.push({
      userId: req.user!._id as any,
      comment,
      createdAt: new Date()
    });

    await note.save();
    return res.status(200).json({ message: 'Comment posted successfully', note });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getRecommendedNotes = async (req: AuthRequest, res: Response) => {
  try {
    const user = req.user!;
    const dept = user.department || 'General';

    // Query notes matching user's department, sorted by rating
    const notes = await Notes.find({ department: dept }).populate('uploadedBy', 'name profilePhoto');
    
    // Sort logic
    const sorted = notes.map(n => {
      const avg = n.ratings.length > 0
        ? n.ratings.reduce((sum, r) => sum + r.rating, 0) / n.ratings.length
        : 0;
      return {
        ...n.toObject(),
        averageRating: Math.round(avg * 10) / 10
      };
    }).sort((a, b) => b.averageRating - a.averageRating);

    // Call AI to generate recommendation insights
    const titlesList = sorted.slice(0, 3).map(n => `"${n.title}" (${n.subject})`).join(', ');
    const aiInsightPrompt = `Given the user's department: ${dept} and these popular notes: ${titlesList || 'None'}, provide a single-line recommendation statement for their homepage.`;
    const aiMessage = await generateAIResponse(aiInsightPrompt, 'You are an AI note recommender. Keep answers under 25 words.');

    return res.status(200).json({
      notes: sorted.slice(0, 5),
      aiRecommendationMessage: aiMessage.trim()
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};
