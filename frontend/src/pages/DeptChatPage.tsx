import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import api from '../services/api';
import { Send, Image, Smile, Mic, Volume2, Users, AlertCircle, ArrowLeft } from 'lucide-react';

interface ChatRoom {
  _id: string;
  name?: string;
  isGroup: boolean;
  type: 'direct' | 'group' | 'department' | 'batch';
  participants: any[];
  department?: string;
}

interface ChatMessage {
  _id?: string;
  chatId: string;
  senderId: {
    _id: string;
    name: string;
    profilePhoto: string;
    role: string;
  };
  text?: string;
  fileUrl?: string;
  fileType?: 'image' | 'pdf' | 'audio' | 'general';
  reactions: { userId: string; emoji: string }[];
  createdAt: string;
}

export const DeptChatPage: React.FC = () => {
  const { user } = useAuth();
  const { socket } = useSocket();

  const [loadingRoom, setLoadingRoom] = useState(true);
  const [activeRoom, setActiveRoom] = useState<ChatRoom | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [activeTypingUser, setActiveTypingUser] = useState<string | null>(null);
  
  const bottomRef = useRef<HTMLDivElement>(null);

  // Fetch rooms on component mount to find the department room
  useEffect(() => {
    const fetchDeptRoom = async () => {
      try {
        setLoadingRoom(true);
        const res = await api.get('/chat/rooms');
        const roomsList: ChatRoom[] = res.data.chats || [];
        
        // Find the room of type 'department'
        const deptRoom = roomsList.find((r) => r.type === 'department');
        if (deptRoom) {
          setActiveRoom(deptRoom);
        } else {
          console.warn('Department chat room not found in fetched rooms list.');
        }
      } catch (err) {
        console.error('Error fetching department room:', err);
      } finally {
        setLoadingRoom(false);
      }
    };
    fetchDeptRoom();
  }, []);

  // Listen to socket triggers
  useEffect(() => {
    if (!socket || !activeRoom) return;

    socket.emit('join_room', activeRoom._id);

    const handleReceiveMessage = (msg: any) => {
      if (msg.chatId === activeRoom._id) {
        setMessages((prev) => [...prev, msg]);
      }
    };

    const handleUserTyping = (data: any) => {
      if (data.chatId === activeRoom._id) {
        if (data.isTyping) {
          setActiveTypingUser(data.senderName);
        } else {
          setActiveTypingUser(null);
        }
      }
    };

    socket.on('receive_message', handleReceiveMessage);
    socket.on('user_typing', handleUserTyping);

    return () => {
      socket.off('receive_message', handleReceiveMessage);
      socket.off('user_typing', handleUserTyping);
    };
  }, [socket, activeRoom]);

  // Load chat history
  useEffect(() => {
    if (!activeRoom) return;
    const fetchHistory = async () => {
      try {
        const res = await api.get(`/chat/messages/${activeRoom._id}`);
        setMessages(res.data.messages || []);
      } catch (err) {
        console.error('Error fetching message history:', err);
      }
    };
    fetchHistory();
  }, [activeRoom]);

  // Auto-scroll messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeTypingUser]);

  const handleSend = async (e: React.FormEvent, filePayload?: { url: string; type: 'image' | 'pdf' | 'audio' }) => {
    e.preventDefault();
    if (!text.trim() && !filePayload) return;
    if (!activeRoom) return;

    try {
      const payload = {
        chatId: activeRoom._id,
        text: text.trim() || undefined,
        fileUrl: filePayload?.url,
        fileType: filePayload?.type
      };

      const res = await api.post('/chat/messages', payload);
      const newMsg = res.data.message;

      // Append locally
      setMessages((prev) => [...prev, newMsg]);

      // Emit to room
      if (socket) {
        socket.emit('send_message', newMsg);
        // Clear typing status
        socket.emit('typing', { chatId: activeRoom._id, senderName: user!.name, isTyping: false });
      }

      setText('');
      setIsTyping(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setText(e.target.value);
    if (!socket || !activeRoom) return;

    if (!isTyping && e.target.value.length > 0) {
      setIsTyping(true);
      socket.emit('typing', { chatId: activeRoom._id, senderName: user!.name, isTyping: true });
    } else if (e.target.value.length === 0) {
      setIsTyping(false);
      socket.emit('typing', { chatId: activeRoom._id, senderName: user!.name, isTyping: false });
    }
  };

  const triggerEmoji = (emoji: string) => {
    setText((prev) => prev + emoji);
  };

  const simulateMediaUpload = (type: 'image' | 'pdf' | 'audio') => {
    const urls = {
      image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=600',
      pdf: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
    };
    const e = { preventDefault: () => {} } as React.FormEvent;
    handleSend(e, { url: urls[type], type });
  };

  return (
    <div className="h-[calc(100vh-8rem)] glass-card rounded-3xl overflow-hidden border flex flex-col justify-between bg-slate-50/50 dark:bg-slate-900/15 max-w-7xl mx-auto shadow-xl">
      {loadingRoom ? (
        <div className="flex-1 flex flex-col items-center justify-center space-y-3">
          <div className="h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Loading Department lounge...</span>
        </div>
      ) : activeRoom ? (
        <>
          {/* Header */}
          <div className="h-16 border-b dark:border-slate-800 px-6 flex items-center justify-between bg-white/40 dark:bg-slate-950/40 backdrop-blur-md">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-indigo-500/10 text-indigo-500 flex items-center justify-center rounded-xl font-bold border border-indigo-500/25">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">{activeRoom.name || `${user?.department} Department Lounge`}</h3>
                <span className="text-[9px] text-emerald-500 font-bold tracking-wider uppercase flex items-center space-x-1.5 mt-0.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping inline-block"></span>
                  <span>Active Lounge ({activeRoom.participants?.length || 1} Members Joined)</span>
                </span>
              </div>
            </div>

            {/* Mock Media Attachments */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => simulateMediaUpload('image')}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-indigo-500 rounded-xl transition-colors"
                title="Send Image Mock"
              >
                <Image className="h-4 w-4" />
              </button>
              <button
                onClick={() => simulateMediaUpload('audio')}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-indigo-500 rounded-xl transition-colors"
                title="Send Voice Recording Mock"
              >
                <Mic className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages Logs */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col justify-center items-center text-slate-400 space-y-2 py-12">
                <Users className="h-10 w-10 text-indigo-500/30" />
                <h4 className="font-bold text-xs">Welcome to {user?.department} lounge!</h4>
                <p className="text-[10px] text-slate-400 text-center max-w-xs">Be the first to start a discussion. All messages sent here are visible to all students of the {user?.department} department.</p>
              </div>
            ) : (
              messages.map((msg, idx) => {
                const isMe = msg.senderId._id === user!.id;
                return (
                  <div key={idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'} items-end space-x-2`}>
                    {!isMe && (
                      <img
                        src={msg.senderId.profilePhoto}
                        alt={msg.senderId.name}
                        className="w-8 h-8 rounded-full object-cover mb-1 ring-2 ring-indigo-500/10"
                      />
                    )}
                    <div className="max-w-[70%]">
                      {!isMe && (
                        <span className="text-[9px] text-slate-400 font-bold block mb-1 pl-1">
                          {msg.senderId.name} • <span className="capitalize text-indigo-500">{msg.senderId.role}</span>
                        </span>
                      )}
                      <div
                        className={`p-3.5 rounded-2xl text-xs space-y-1.5 leading-relaxed ${
                          isMe
                            ? 'bg-indigo-600 text-white rounded-br-none shadow-lg shadow-indigo-600/10'
                            : 'bg-white dark:bg-slate-800 border rounded-bl-none shadow-sm'
                        }`}
                      >
                        {msg.text && <p>{msg.text}</p>}

                        {msg.fileUrl && (
                          <div className="pt-1">
                            {msg.fileType === 'image' ? (
                              <img src={msg.fileUrl} alt="Attached" className="rounded-lg max-h-48 object-cover border border-slate-200/20" />
                            ) : msg.fileType === 'audio' ? (
                              <div className="flex items-center space-x-2 bg-slate-100 dark:bg-slate-700/60 p-2.5 rounded-xl text-[10px] text-slate-600 dark:text-slate-300">
                                <Volume2 className="h-4 w-4 text-indigo-500 animate-bounce" />
                                <audio src={msg.fileUrl} controls className="w-40 h-8" />
                              </div>
                            ) : (
                              <a href={msg.fileUrl} target="_blank" rel="noreferrer" className="text-indigo-400 hover:underline inline-flex items-center space-x-1">
                                <span>Download Attachment</span>
                              </a>
                            )}
                          </div>
                        )}
                        <span className={`text-[8px] block text-right pt-0.5 ${isMe ? 'text-indigo-200' : 'text-slate-400'}`}>
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}

            {activeTypingUser && (
              <div className="flex items-center space-x-2 text-[10px] text-slate-400 pl-10">
                <span className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce"></span>
                <span className="animate-pulse">{activeTypingUser} is typing...</span>
              </div>
            )}
            <div ref={bottomRef}></div>
          </div>

          {/* Form Input */}
          <form onSubmit={handleSend} className="p-4 border-t dark:border-slate-800/80 bg-white dark:bg-slate-900/60 backdrop-blur-md flex items-center space-x-3">
            <div className="flex space-x-1">
              <button
                type="button"
                onClick={() => triggerEmoji('👍')}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-xs transition-colors"
              >
                👍
              </button>
              <button
                type="button"
                onClick={() => triggerEmoji('🔥')}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-xs transition-colors"
              >
                🔥
              </button>
            </div>

            <input
              type="text"
              placeholder={`Send message to all ${user?.department} students...`}
              value={text}
              onChange={handleInputChange}
              className="flex-1 px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-slate-100/50 dark:bg-slate-900/50 focus:outline-none transition-all"
            />

            <button
              type="submit"
              className="p-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg shadow-indigo-600/20 active:scale-95 transition-all flex items-center justify-center"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </>
      ) : (
        <div className="flex-1 flex flex-col justify-center items-center text-slate-400 space-y-3 py-12">
          <AlertCircle className="h-12 w-12 text-rose-500/40" />
          <h4 className="font-bold text-sm text-slate-700 dark:text-slate-300">Room Initialization Error</h4>
          <p className="text-[10px] text-slate-400 text-center max-w-xs">We could not establish a connection to your department's Lounge. Please try re-logging or contact support.</p>
        </div>
      )}
    </div>
  );
};
export default DeptChatPage;
