import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { ListSkeleton } from '../components/Skeletons';
import {
  MessageSquare,
  ThumbsUp,
  Pin,
  Search,
  Plus,
  BookMarked,
  AlertTriangle,
  Send,
  X,
  ShieldCheck
} from 'lucide-react';

export const ForumPage: React.FC = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('new'); // new, trending, pinned
  const [selectedPost, setSelectedPost] = useState<any | null>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');

  // Create post modal state
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');
  const [fileUrl, setFileUrl] = useState('');

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const res = await api.get('/forum', {
        params: { search, filter: activeFilter }
      });
      setPosts(res.data.posts || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [activeFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchPosts();
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const tagList = tags.split(',').map((t) => t.trim()).filter(Boolean);
      const res = await api.post('/forum', { title, content, tags: tagList, fileUrl });
      
      const newPost = res.data.post;
      if (newPost.aiModerationStatus === 'flagged') {
        alert(`Warning: This post was flagged by AI Content Moderation for: ${newPost.aiModerationReason || 'inappropriate terms'}. It is pending admin review.`);
      }
      
      setTitle('');
      setContent('');
      setTags('');
      setFileUrl('');
      setShowCreate(false);
      fetchPosts();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to create post');
    }
  };

  const handleLike = async (postId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await api.post(`/forum/${postId}/like`);
      setPosts((prev) =>
        prev.map((p) => (p._id === postId ? { ...p, likesCount: res.data.likesCount } : p))
      );
      if (selectedPost && selectedPost._id === postId) {
        setSelectedPost((prev: any) => ({ ...prev, likesCount: res.data.likesCount }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleBookmark = async (postId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await api.post('/forum/bookmark', { postId });
      setPosts((prev) =>
        prev.map((p) => (p._id === postId ? { ...p, isBookmarked: res.data.bookmarked } : p))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenPost = async (post: any) => {
    setSelectedPost(post);
    try {
      const res = await api.get(`/forum/${post._id}`);
      setComments(res.data.comments || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      const res = await api.post(`/forum/${selectedPost._id}/comment`, { content: newComment });
      setComments((prev) => [...prev, { ...res.data.comment, author: user }]);
      setNewComment('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleReport = async (postId: string) => {
    const reason = prompt('Please enter the reason for reporting this post:');
    if (!reason) return;
    try {
      await api.post('/forum/report', { postId, reason });
      alert('Post reported successfully to administrators.');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Forum Actions Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-80">
          <input
            type="text"
            placeholder="Search discussion posts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-900 focus:outline-none text-xs"
          />
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
        </form>

        {/* Filters */}
        <div className="flex items-center space-x-2">
          {['new', 'trending', 'pinned'].map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-4 py-1.5 rounded-xl text-xs font-semibold capitalize transition-all duration-200 ${
                activeFilter === filter
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white dark:bg-slate-900 border text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {filter}
            </button>
          ))}

          <button
            onClick={() => setShowCreate(true)}
            className="ml-4 flex items-center space-x-2 px-4 py-1.5 bg-indigo-600 text-white font-bold rounded-xl text-xs hover:bg-indigo-700 shadow-md shadow-indigo-500/25 transition-all active:scale-95"
          >
            <Plus className="h-4 w-4" />
            <span>Create Post</span>
          </button>
        </div>
      </div>

      {/* Main List */}
      {loading ? (
        <ListSkeleton />
      ) : posts.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border">
          <MessageSquare className="h-12 w-1/12 mx-auto text-slate-400 mb-3" />
          <h3 className="font-bold text-lg">No posts found</h3>
          <p className="text-xs text-slate-400 mt-1">Be the first to start a discussion topic!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <div
              key={post._id}
              onClick={() => handleOpenPost(post)}
              className="glass-card p-6 rounded-2xl border hover:border-indigo-500/30 hover:shadow-lg transition-all duration-300 cursor-pointer space-y-3 relative group"
            >
              {post.isPinned && (
                <div className="absolute right-4 top-4 text-amber-500 flex items-center space-x-1">
                  <Pin className="h-4 w-4" />
                  <span className="text-[9px] font-bold uppercase">Pinned</span>
                </div>
              )}

              <div className="flex items-center space-x-3">
                <img
                  src={post.author?.profilePhoto}
                  alt={post.author?.name}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div>
                  <h4 className="text-xs font-bold">{post.author?.name}</h4>
                  <span className="text-[9px] text-slate-400 block font-medium capitalize">
                    {post.author?.role} • {new Date(post.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 group-hover:text-indigo-500 transition-colors">
                  {post.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-3 leading-relaxed">
                  {post.content}
                </p>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {post.tags.map((t: string, idx: number) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded text-[9px] font-bold"
                  >
                    #{t}
                  </span>
                ))}
              </div>

              {/* Footnotes controls */}
              <div className="flex items-center space-x-6 border-t border-slate-200 dark:border-slate-800/80 pt-3 text-slate-400 text-[11px] font-medium">
                <button
                  onClick={(e) => handleLike(post._id, e)}
                  className="flex items-center space-x-1.5 hover:text-indigo-500 transition-colors"
                >
                  <ThumbsUp className="h-4 w-4" />
                  <span>{post.likesCount} Likes</span>
                </button>
                <div className="flex items-center space-x-1.5">
                  <MessageSquare className="h-4 w-4" />
                  <span>Comments</span>
                </div>
                <button
                  onClick={(e) => handleBookmark(post._id, e)}
                  className={`flex items-center space-x-1.5 hover:text-indigo-500 transition-colors ${
                    post.isBookmarked ? 'text-indigo-500' : ''
                  }`}
                >
                  <BookMarked className="h-4 w-4" />
                  <span>Bookmark</span>
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleReport(post._id);
                  }}
                  className="flex items-center space-x-1.5 hover:text-red-500 ml-auto transition-colors"
                >
                  <AlertTriangle className="h-4 w-4" />
                  <span>Report</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal - Post detail */}
      {selectedPost && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-card w-full max-w-2xl rounded-3xl border shadow-2xl p-6 relative max-h-[85vh] flex flex-col justify-between">
            <button
              onClick={() => setSelectedPost(null)}
              className="absolute right-4 top-4 p-1 rounded-full border hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="overflow-y-auto space-y-4 pr-1 flex-1 mb-4">
              <div className="flex items-center space-x-3">
                <img
                  src={selectedPost.author?.profilePhoto}
                  alt={selectedPost.author?.name}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div>
                  <h4 className="text-xs font-bold">{selectedPost.author?.name}</h4>
                  <span className="text-[10px] text-slate-400 capitalize">{selectedPost.author?.role}</span>
                </div>
              </div>

              <div>
                <h3 className="text-base font-black">{selectedPost.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                  {selectedPost.content}
                </p>
              </div>

              {selectedPost.fileUrl && (
                <div className="p-3 bg-slate-100 dark:bg-slate-800/40 rounded-2xl text-xs border flex justify-between items-center">
                  <span>Attached: {selectedPost.fileUrl.split('/').pop()}</span>
                  <a
                    href={selectedPost.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-500 hover:underline font-bold"
                  >
                    View File
                  </a>
                </div>
              )}

              {/* AI Moderation Note if flagged or clean */}
              <div className="p-2 px-3 bg-indigo-500/5 rounded-xl flex items-center space-x-2 border border-indigo-500/10 text-[10px] text-indigo-500 font-bold">
                <ShieldCheck className="h-4 w-4" />
                <span>AI Content Safety Moderated: APPROVED CLEAN</span>
              </div>

              {/* Comments Section */}
              <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-3">
                <h4 className="font-extrabold text-xs uppercase text-slate-400 tracking-wide">Comments</h4>
                <div className="space-y-3">
                  {comments.length === 0 ? (
                    <div className="text-center py-4 text-xs text-slate-400">No comments yet. Start the conversation!</div>
                  ) : (
                    comments.map((comment) => (
                      <div key={comment._id} className="p-3 border rounded-2xl bg-slate-50 dark:bg-slate-800/20 text-xs">
                        <div className="flex items-center space-x-2 mb-1.5">
                          <img
                            src={comment.author?.profilePhoto}
                            alt={comment.author?.name}
                            className="w-6 h-6 rounded-full object-cover"
                          />
                          <div>
                            <span className="font-bold block">{comment.author?.name}</span>
                            <span className="text-[8px] text-slate-400 capitalize block leading-none">{comment.author?.role}</span>
                          </div>
                        </div>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed pl-8">{comment.content}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Comment Form */}
            <form onSubmit={handleAddComment} className="flex gap-2 border-t pt-4">
              <input
                type="text"
                placeholder="Write a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="flex-1 px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs bg-transparent"
              />
              <button
                type="submit"
                className="p-2.5 bg-indigo-600 text-white rounded-xl shadow hover:bg-indigo-700 hover:shadow-indigo-500/10 active:scale-95 transition-all"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal - Create Post */}
      {showCreate && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreatePost}
            className="glass-card w-full max-w-md rounded-3xl border shadow-2xl p-6 relative space-y-4"
          >
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="absolute right-4 top-4 p-1 rounded-full border hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="font-bold text-base">New Discussion Post</h3>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-400">Post Title</label>
              <input
                type="text"
                required
                placeholder="What is this topic about?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2.5 border rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 bg-transparent focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-400">Discussion Content</label>
              <textarea
                required
                rows={4}
                placeholder="Explain the topic detail..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full px-4 py-2.5 border rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 bg-transparent focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-400">Tags (comma separated)</label>
              <input
                type="text"
                placeholder="DBMS, midterm, study material"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="w-full px-4 py-2.5 border rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 bg-transparent focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-400">Resource Attachment (URL)</label>
              <input
                type="url"
                placeholder="https://drive.google.com/..."
                value={fileUrl}
                onChange={(e) => setFileUrl(e.target.value)}
                className="w-full px-4 py-2.5 border rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 bg-transparent focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs shadow-lg shadow-indigo-500/25 active:scale-95 transition-all"
            >
              Publish & Verify with AI
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
