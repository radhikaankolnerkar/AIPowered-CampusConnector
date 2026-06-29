import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Notice } from '../models/Notice';
import { generateAIResponse } from '../services/aiService';

export const uploadNotice = async (req: AuthRequest, res: Response) => {
  try {
    const { title, content, roleAudience, departmentAudience, generateSummary, translateLanguages } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    const notice = new Notice({
      title,
      content,
      roleAudience: roleAudience || ['student', 'faculty'],
      departmentAudience: departmentAudience || 'All',
      createdBy: req.user!._id
    });

    // Generate AI Summary if requested
    if (generateSummary) {
      const summaryPrompt = `Please summarize the following college notice into a short, concise list of bullet points:\n\nTitle: ${title}\nContent: ${content}`;
      const summary = await generateAIResponse(summaryPrompt, 'You are an AI Notice Summarizer. Summarize long college notices into short bullet points.');
      notice.aiSummary = summary;
    }

    // Generate AI Translations if requested
    if (translateLanguages && Array.isArray(translateLanguages)) {
      const translationMap: { [key: string]: string } = {};
      for (const lang of translateLanguages) {
        const transPrompt = `Translate the following college notice content into language code "${lang}". Only output the translated text:\n\nTitle: ${title}\nContent: ${content}`;
        const transResult = await generateAIResponse(transPrompt, `You are a translator translating text to language code: ${lang}.`);
        translationMap[lang] = transResult;
      }
      notice.translations = translationMap as any;
    }

    await notice.save();
    return res.status(201).json({ message: 'Notice uploaded successfully', notice });
  } catch (error: any) {
    console.error('Upload notice error:', error);
    return res.status(500).json({ message: error.message });
  }
};

export const getNotices = async (req: AuthRequest, res: Response) => {
  try {
    const user = req.user!;
    
    // Admins see all notices, others see notices matching their role and department
    const query: any = {};
    if (user.role !== 'admin') {
      query.roleAudience = user.role;
      query.$or = [
        { departmentAudience: 'All' },
        { departmentAudience: user.department }
      ];
    }

    const notices = await Notice.find(query)
      .populate('createdBy', 'name role profilePhoto')
      .sort({ createdAt: -1 });

    return res.status(200).json({ notices });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const deleteNotice = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const notice = await Notice.findById(id);
    if (!notice) {
      return res.status(404).json({ message: 'Notice not found' });
    }

    // Only creator or admin can delete
    if (notice.createdBy.toString() !== req.user!._id.toString() && req.user!.role !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    await notice.deleteOne();
    return res.status(200).json({ message: 'Notice deleted successfully' });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};
