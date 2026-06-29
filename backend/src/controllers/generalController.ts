import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Event } from '../models/Event';
import { LostFound } from '../models/LostFound';
import { Poll } from '../models/Poll';
import { Notification } from '../models/Notification';
import User from '../models/User';
import { Post } from '../models/Forum';
import { Notes } from '../models/Notes';
import { Assignment, Submission } from '../models/Assignment';

// EVENT MANAGEMENT
export const createEvent = async (req: AuthRequest, res: Response) => {
  try {
    const { title, description, type, date, location, organizer } = req.body;
    if (!title || !description || !type || !date || !location || !organizer) {
      return res.status(400).json({ message: 'Missing event specifications' });
    }

    const event = new Event({
      title,
      description,
      type,
      date: new Date(date),
      location,
      organizer,
      registeredStudents: [],
      createdBy: req.user!._id
    });

    await event.save();
    return res.status(201).json({ message: 'Event created successfully', event });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getEvents = async (req: AuthRequest, res: Response) => {
  try {
    const events = await Event.find().sort({ date: 1 });
    const eventsWithReg = events.map(e => {
      const isRegistered = e.registeredStudents.some(r => r.studentId.toString() === req.user!._id.toString());
      return {
        ...e.toObject(),
        isRegistered,
        registrationsCount: e.registeredStudents.length
      };
    });
    return res.status(200).json({ events: eventsWithReg });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const registerForEvent = async (req: AuthRequest, res: Response) => {
  try {
    const { eventId } = req.body;
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const alreadyRegistered = event.registeredStudents.some(r => r.studentId.toString() === req.user!._id.toString());
    if (alreadyRegistered) {
      return res.status(400).json({ message: 'You are already registered for this event' });
    }

    // Generate unique ticket string
    const qrCodeText = `TICKET-${event._id}-${req.user!._id}-${Date.now()}`;
    event.registeredStudents.push({
      studentId: req.user!._id as any,
      qrCodeText,
      checkedIn: false
    });

    await event.save();
    return res.status(200).json({ message: 'Registered successfully!', qrCodeText });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const scanEventQR = async (req: AuthRequest, res: Response) => {
  try {
    const { qrCodeText } = req.body;
    if (!qrCodeText) {
      return res.status(400).json({ message: 'QR Code Text is required' });
    }

    // Find event containing this token
    const event = await Event.findOne({ 'registeredStudents.qrCodeText': qrCodeText });
    if (!event) {
      return res.status(404).json({ message: 'Invalid ticket or ticket not found' });
    }

    const regIndex = event.registeredStudents.findIndex(r => r.qrCodeText === qrCodeText);
    if (event.registeredStudents[regIndex].checkedIn) {
      return res.status(400).json({ message: 'Ticket has already been scanned/checked-in' });
    }

    event.registeredStudents[regIndex].checkedIn = true;
    event.registeredStudents[regIndex].checkedInAt = new Date();
    await event.save();

    const student = await User.findById(event.registeredStudents[regIndex].studentId);

    return res.status(200).json({
      message: `Checked in successfully for ${event.title}`,
      studentName: student?.name,
      checkedInAt: event.registeredStudents[regIndex].checkedInAt
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

// LOST & FOUND
export const reportLostFound = async (req: AuthRequest, res: Response) => {
  try {
    const { title, description, status, imageUrl, locationSeen, contactEmail, contactPhone } = req.body;
    if (!title || !description || !status || !locationSeen || !contactEmail) {
      return res.status(400).json({ message: 'Missing report specification parameters' });
    }

    const lf = new LostFound({
      title,
      description,
      status,
      imageUrl,
      locationSeen,
      contactEmail,
      contactPhone,
      reportedBy: req.user!._id
    });

    await lf.save();
    return res.status(201).json({ message: 'Report registered successfully', item: lf });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getLostFoundItems = async (req: AuthRequest, res: Response) => {
  try {
    const items = await LostFound.find().populate('reportedBy', 'name profilePhoto').sort({ createdAt: -1 });
    return res.status(200).json({ items });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const claimItem = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const item = await LostFound.findById(id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }
    
    item.status = 'claimed';
    await item.save();

    return res.status(200).json({ message: 'Item marked as claimed successfully', item });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

// POLL SYSTEM
export const createPoll = async (req: AuthRequest, res: Response) => {
  try {
    const { question, options, durationHours } = req.body;
    if (!question || !options || !Array.isArray(options) || options.length < 2) {
      return res.status(400).json({ message: 'Polls require a question and at least 2 options' });
    }

    const poll = new Poll({
      question,
      options: options.map(o => ({ text: o, voters: [] })),
      createdBy: req.user!._id,
      expiresAt: new Date(Date.now() + (durationHours || 24) * 60 * 60 * 1000)
    });

    await poll.save();
    return res.status(201).json({ message: 'Poll created successfully', poll });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getPolls = async (req: AuthRequest, res: Response) => {
  try {
    const polls = await Poll.find().populate('createdBy', 'name designation profilePhoto').sort({ createdAt: -1 });
    
    const pollsWithVoteState = polls.map(p => {
      let userVotedOptionIndex = -1;
      let totalVotes = 0;
      
      const optionBreakdown = p.options.map((o, idx) => {
        const count = o.voters.length;
        totalVotes += count;
        if (o.voters.some(v => v.toString() === req.user!._id.toString())) {
          userVotedOptionIndex = idx;
        }
        return {
          text: o.text,
          votesCount: count
        };
      });

      return {
        id: p._id,
        question: p.question,
        createdBy: p.createdBy,
        expiresAt: p.expiresAt,
        totalVotes,
        userVotedOptionIndex,
        options: optionBreakdown,
        isExpired: new Date() > p.expiresAt
      };
    });

    return res.status(200).json({ polls: pollsWithVoteState });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const votePoll = async (req: AuthRequest, res: Response) => {
  try {
    const { pollId, optionIndex } = req.body;
    const poll = await Poll.findById(pollId);
    if (!poll) {
      return res.status(404).json({ message: 'Poll not found' });
    }

    if (new Date() > poll.expiresAt) {
      return res.status(400).json({ message: 'Poll has expired' });
    }

    // Check if user has already voted
    let userVoted = false;
    poll.options.forEach(opt => {
      if (opt.voters.some(v => v.toString() === req.user!._id.toString())) {
        userVoted = true;
      }
    });

    if (userVoted) {
      return res.status(400).json({ message: 'You have already voted on this poll' });
    }

    poll.options[optionIndex].voters.push(req.user!._id as any);
    await poll.save();

    return res.status(200).json({ message: 'Vote registered successfully' });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

// NOTIFICATION SYSTEM
export const getNotifications = async (req: AuthRequest, res: Response) => {
  try {
    const notifications = await Notification.find({ recipientId: req.user!._id }).sort({ createdAt: -1 });
    const unreadCount = await Notification.countDocuments({ recipientId: req.user!._id, isRead: false });

    return res.status(200).json({ notifications, unreadCount });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const markNotificationsRead = async (req: AuthRequest, res: Response) => {
  try {
    await Notification.updateMany({ recipientId: req.user!._id, isRead: false }, { isRead: true });
    return res.status(200).json({ message: 'Notifications marked as read' });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

// ADMIN ANALYTICS DASHBOARD
export const getAdminAnalytics = async (req: AuthRequest, res: Response) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalFaculty = await User.countDocuments({ role: 'faculty' });
    const totalPosts = await Post.countDocuments();
    const totalNotes = await Notes.countDocuments();
    const totalAssignments = await Assignment.countDocuments();
    const totalSubmissions = await Submission.countDocuments();

    // Assignment Completion stats
    const completionRate = totalAssignments > 0 ? (totalSubmissions / (totalAssignments * Math.max(1, totalStudents))) * 100 : 0;

    // Retrieve active post counts per category
    const activePostsList = await Post.aggregate([
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    // Format active tags
    const trendingTags = activePostsList.map(item => ({
      tag: item._id,
      count: item.count
    }));

    return res.status(200).json({
      totals: {
        students: totalStudents,
        faculty: totalFaculty,
        posts: totalPosts,
        notes: totalNotes,
        assignments: totalAssignments
      },
      assignmentCompletionRate: Math.round(completionRate),
      trendingTags
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const globalSearch = async (req: AuthRequest, res: Response) => {
  try {
    const { q } = req.query;
    if (!q || typeof q !== 'string') {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const regex = new RegExp(q, 'i');

    const [assignments, notes, posts, events, students, faculty] = await Promise.all([
      Assignment.find({ $or: [{ title: regex }, { description: regex }] }).limit(5),
      Notes.find({ $or: [{ title: regex }, { description: regex }] }).limit(5),
      Post.find({ $or: [{ title: regex }, { content: regex }] }).limit(5),
      Event.find({ $or: [{ title: regex }, { description: regex }] }).limit(5),
      User.find({ role: 'student', fullName: regex }).select('fullName name email department branch profilePhoto').limit(5),
      User.find({ role: 'faculty', fullName: regex }).select('fullName name email department profilePhoto').limit(5)
    ]);

    return res.status(200).json({
      assignments,
      notes,
      discussions: posts,
      events,
      students,
      faculty
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};
