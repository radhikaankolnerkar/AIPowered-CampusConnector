import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Post, Comment, Bookmark, Report } from '../models/Forum';
import { generateAIResponse } from '../services/aiService';

export const createPost = async (req: AuthRequest, res: Response) => {
  try {
    const { title, content, tags, fileUrl, fileType } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    const post = new Post({
      title,
      content,
      tags: tags || [],
      fileUrl,
      fileType: fileType || 'text',
      author: req.user!._id,
      aiModerationStatus: 'pending'
    });

    // AI Moderation Hook
    const moderationPrompt = `Evaluate this post for toxicity, hate speech, spam or inappropriate student content. Output your response as a JSON string with keys "status" (either "clean" or "flagged") and "reason" (string detailing why it was flagged or empty):\n\nTitle: ${title}\nContent: ${content}`;
    const moderationResponse = await generateAIResponse(moderationPrompt, 'You are an AI Content Moderator. Analyze user posts for safety.');

    try {
      const evaluation = JSON.parse(moderationResponse.trim().replace(/```json/g, '').replace(/```/g, ''));
      post.aiModerationStatus = evaluation.status || 'clean';
      post.aiModerationReason = evaluation.reason || '';
    } catch {
      // Fallback
      post.aiModerationStatus = 'clean';
    }

    await post.save();
    return res.status(201).json({ message: 'Post created successfully', post });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getPosts = async (req: AuthRequest, res: Response) => {
  try {
    const { search, tag, filter, page = 1, limit = 10 } = req.query;
    const skipIndex = (Number(page) - 1) * Number(limit);
    
    const query: any = { aiModerationStatus: { $ne: 'flagged' } };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } }
      ];
    }

    if (tag) {
      query.tags = tag;
    }

    let sort: any = { createdAt: -1 };

    if (filter === 'trending') {
      sort = { views: -1, 'likes.length': -1 };
    } else if (filter === 'pinned') {
      query.isPinned = true;
    }

    const posts = await Post.find(query)
      .populate('author', 'name email role profilePhoto')
      .sort(sort)
      .limit(Number(limit))
      .skip(skipIndex);

    // Track bookmarks for logged-in user
    const bookmarks = await Bookmark.find({ userId: req.user!._id });
    const bookmarkedPostIds = new Set(bookmarks.map(b => b.postId.toString()));

    const postsData = posts.map(p => ({
      ...p.toObject(),
      isBookmarked: bookmarkedPostIds.has(p._id.toString()),
      likesCount: p.likes.length
    }));

    const total = await Post.countDocuments(query);

    return res.status(200).json({
      posts: postsData,
      total,
      pages: Math.ceil(total / Number(limit))
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getPostDetails = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const post = await Post.findById(id).populate('author', 'name role profilePhoto');
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Increment views
    post.views += 1;
    await post.save();

    const comments = await Comment.find({ postId: id })
      .populate('author', 'name role profilePhoto')
      .populate('replies.author', 'name role profilePhoto')
      .sort({ createdAt: 1 });

    const isBookmarked = await Bookmark.exists({ userId: req.user!._id, postId: id });

    return res.status(200).json({
      post: {
        ...post.toObject(),
        isBookmarked: !!isBookmarked,
        likesCount: post.likes.length
      },
      comments
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const likePost = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const index = post.likes.indexOf(req.user!._id as any);
    if (index === -1) {
      post.likes.push(req.user!._id as any);
    } else {
      post.likes.splice(index, 1);
    }

    await post.save();
    return res.status(200).json({ message: 'Like status toggled', likesCount: post.likes.length });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const commentPost = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    if (!content) {
      return res.status(400).json({ message: 'Comment content is required' });
    }

    const comment = new Comment({
      postId: id,
      author: req.user!._id,
      content
    });

    await comment.save();
    return res.status(201).json({ message: 'Comment added', comment });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const replyComment = async (req: AuthRequest, res: Response) => {
  try {
    const { commentId } = req.params;
    const { content } = req.body;
    if (!content) {
      return res.status(400).json({ message: 'Reply content is required' });
    }

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    comment.replies.push({
      author: req.user!._id as any,
      content,
      createdAt: new Date()
    });

    await comment.save();
    return res.status(200).json({ message: 'Reply added', comment });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const toggleBookmark = async (req: AuthRequest, res: Response) => {
  try {
    const { postId } = req.body;
    const bookmark = await Bookmark.findOne({ userId: req.user!._id, postId });

    if (bookmark) {
      await bookmark.deleteOne();
      return res.status(200).json({ message: 'Post removed from bookmarks', bookmarked: false });
    } else {
      const newBookmark = new Bookmark({ userId: req.user!._id, postId });
      await newBookmark.save();
      return res.status(200).json({ message: 'Post bookmarked', bookmarked: true });
    }
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const reportPost = async (req: AuthRequest, res: Response) => {
  try {
    const { postId, reason } = req.body;
    if (!postId || !reason) {
      return res.status(400).json({ message: 'Post ID and reason are required' });
    }

    const report = new Report({
      postId,
      reporterId: req.user!._id,
      reason
    });
    await report.save();

    await Post.findByIdAndUpdate(postId, { isReported: true });

    return res.status(200).json({ message: 'Post reported to administrators' });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};
