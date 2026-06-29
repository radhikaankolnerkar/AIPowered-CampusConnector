import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Chat, Message } from '../models/Chat';
import User from '../models/User';

export const getChats = async (req: AuthRequest, res: Response) => {
  try {
    const user = req.user!;
    
    // Auto-create/join department chat room for this user
    if (user.department) {
      let deptChat = await Chat.findOne({ type: 'department', department: user.department });
      if (!deptChat) {
        deptChat = new Chat({
          name: `${user.department} Department Lounge`,
          isGroup: true,
          type: 'department',
          department: user.department,
          participants: [user._id]
        });
        await deptChat.save();
      } else if (!deptChat.participants.some(p => p.toString() === user._id.toString())) {
        deptChat.participants.push(user._id);
        await deptChat.save();
      }
    }

    // Auto-create/join batch chat room if applicable
    if (user.role === 'student' && user.studentProfile?.batch) {
      let batchChat = await Chat.findOne({ type: 'batch', department: user.department, batch: user.studentProfile.batch });
      if (!batchChat) {
        batchChat = new Chat({
          name: `${user.department} - Batch ${user.studentProfile.batch}`,
          isGroup: true,
          type: 'batch',
          department: user.department,
          batch: user.studentProfile.batch,
          participants: [user._id]
        });
        await batchChat.save();
      } else if (!batchChat.participants.some(p => p.toString() === user._id.toString())) {
        batchChat.participants.push(user._id);
        await batchChat.save();
      }
    }

    // User sees chats they are participants of. 
    // For Department/Batch chats, we also auto-resolve them if they match.
    // To make it easy, we find chats where participants include user._id.
    const chats = await Chat.find({ participants: user._id })
      .populate('participants', 'name email role profilePhoto')
      .sort({ updatedAt: -1 });

    return res.status(200).json({ chats });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const createChat = async (req: AuthRequest, res: Response) => {
  try {
    const { name, isGroup, type, participantIds, department, batch } = req.body;
    const user = req.user!;

    if (type === 'direct') {
      const otherUserId = participantIds[0];
      if (!otherUserId) {
        return res.status(400).json({ message: 'Participant ID is required for direct chat' });
      }

      // Check if direct chat already exists
      let chat = await Chat.findOne({
        type: 'direct',
        participants: { $all: [user._id, otherUserId] }
      }).populate('participants', 'name email role profilePhoto');

      if (chat) {
        return res.status(200).json({ chat });
      }

      chat = new Chat({
        type: 'direct',
        isGroup: false,
        participants: [user._id, otherUserId]
      });
      await chat.save();
      const populatedChat = await Chat.findById(chat._id).populate('participants', 'name email role profilePhoto');
      return res.status(201).json({ chat: populatedChat });
    }

    // Group, Department, or Batch chat
    const allParticipants = Array.from(new Set([user._id.toString(), ...(participantIds || [])]));
    const chat = new Chat({
      name,
      isGroup: true,
      type,
      participants: allParticipants,
      department,
      batch
    });

    await chat.save();
    const populatedChat = await Chat.findById(chat._id).populate('participants', 'name email role profilePhoto');
    return res.status(201).json({ chat: populatedChat });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getMessages = async (req: AuthRequest, res: Response) => {
  try {
    const { chatId } = req.params;
    
    // Incrementally mark messages in this chat as read by current user
    await Message.updateMany(
      { chatId, readBy: { $ne: req.user!._id } },
      { $addToSet: { readBy: req.user!._id } }
    );

    const messages = await Message.find({ chatId })
      .populate('senderId', 'name profilePhoto role')
      .sort({ createdAt: 1 });

    return res.status(200).json({ messages });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const sendMessage = async (req: AuthRequest, res: Response) => {
  try {
    const { chatId, text, fileUrl, fileType } = req.body;
    if (!chatId || (!text && !fileUrl)) {
      return res.status(400).json({ message: 'Cannot send empty message' });
    }

    const message = new Message({
      chatId,
      senderId: req.user!._id,
      text,
      fileUrl,
      fileType,
      readBy: [req.user!._id]
    });

    await message.save();

    // Touch Chat record to update timestamp
    await Chat.findByIdAndUpdate(chatId, { updatedAt: new Date() });

    const populatedMsg = await Message.findById(message._id).populate('senderId', 'name profilePhoto role');

    return res.status(201).json({ message: populatedMsg });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};
