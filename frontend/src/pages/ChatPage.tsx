import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import api from '../services/api';
import { Send, Image, Smile, Mic, Volume2 } from 'lucide-react';

interface ChatRoom {
  _id: string;
  name?: string;
  isGroup: boolean;
  type: 'direct' | 'group' | 'department' | 'batch';
  participants: any[];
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

export const ChatPage: React.FC = () => {
  const { user } = useAuth();
  const { socket } = useSocket();

  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [activeRoom, setActiveRoom] = useState<ChatRoom | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [activeTypingUser, setActiveTypingUser] = useState<string | null>(null);
  
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const res = await api.get('/chat/rooms');
        setRooms(res.data.chats || []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchRooms();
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
        console.error(err);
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

  // Simulated reactions or voice/media uploads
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

  const getRoomName = (room: ChatRoom) => {
    if (room.isGroup) return room.name || 'Group Chat';
    // 1-on-1: find name of participant that is NOT current user
    const other = room.participants.find((p) => p._id !== user!.id);
    return other?.name || 'Private Chat';
  };

  return (
    <div className="h-[calc(100vh-8rem)] glass-card rounded-3xl overflow-hidden border flex">
      {/* Sidebar - Rooms List */}
      <div className="w-80 border-r dark:border-slate-800 flex flex-col">
        <div className="p-4 border-b dark:border-slate-800">
          <h3 className="font-extrabold text-sm uppercase text-slate-400 tracking-wider">Chats & Rooms</h3>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {rooms.map((room) => (
            <button
              key={room._id}
              onClick={() => setActiveRoom(room)}
              className={`w-full flex items-center space-x-3 p-3 rounded-2xl text-left transition-all ${
                activeRoom?._id === room._id
                  ? 'bg-indigo-600 text-white'
                  : 'hover:bg-slate-100 dark:hover:bg-slate-800/40 text-slate-700 dark:text-slate-300'
              }`}
            >
              <div className="w-10 h-10 bg-indigo-500/10 text-indigo-500 flex items-center justify-center rounded-xl font-bold border border-indigo-500/25">
                {room.isGroup ? room.name?.slice(0, 2).toUpperCase() : 'DM'}
              </div>
              <div className="overflow-hidden">
                <h4 className="text-xs font-bold truncate leading-snug">{getRoomName(room)}</h4>
                <span className="text-[10px] opacity-60 capitalize tracking-wide">{room.type} room</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main chat window */}
      {activeRoom ? (
        <div className="flex-1 flex flex-col justify-between bg-slate-50/50 dark:bg-slate-900/15">
          {/* Header */}
          <div className="h-14 border-b dark:border-slate-800 px-6 flex items-center justify-between">
            <div>
              <h3 className="text-xs font-extrabold">{getRoomName(activeRoom)}</h3>
              <span className="text-[9px] text-emerald-500 font-bold tracking-wider uppercase block">Connected</span>
            </div>
            {/* Shortcuts */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => simulateMediaUpload('image')}
                className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 rounded-lg"
                title="Send Image Mock"
              >
                <Image className="h-4 w-4" />
              </button>
              <button
                onClick={() => simulateMediaUpload('audio')}
                className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 rounded-lg"
                title="Send Voice Recording Mock"
              >
                <Mic className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Logs */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((msg, idx) => {
              const isMe = msg.senderId._id === user!.id;
              return (
                <div key={idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'} items-end space-x-2`}>
                  {!isMe && (
                    <img
                      src={msg.senderId.profilePhoto}
                      alt={msg.senderId.name}
                      className="w-7 h-7 rounded-full object-cover mb-1"
                    />
                  )}
                  <div className="max-w-[70%]">
                    {!isMe && (
                      <span className="text-[9px] text-slate-400 font-bold block mb-0.5 leading-none">
                        {msg.senderId.name} ({msg.senderId.role})
                      </span>
                    )}
                    <div
                      className={`p-3 rounded-2xl text-xs space-y-1.5 leading-relaxed ${
                        isMe
                          ? 'bg-indigo-600 text-white rounded-br-none shadow-md shadow-indigo-600/10'
                          : 'bg-white dark:bg-slate-800 border rounded-bl-none'
                      }`}
                    >
                      {msg.text && <p>{msg.text}</p>}

                      {msg.fileUrl && (
                        <div>
                          {msg.fileType === 'image' ? (
                            <img src={msg.fileUrl} alt="Attached" className="rounded-lg max-h-40 object-cover" />
                          ) : msg.fileType === 'audio' ? (
                            <div className="flex items-center space-x-2 bg-slate-100 dark:bg-slate-700/60 p-2 rounded-xl text-[10px] text-slate-600 dark:text-slate-300">
                              <Volume2 className="h-4 w-4 text-indigo-500 animate-bounce" />
                              <audio src={msg.fileUrl} controls className="w-40 h-8" />
                            </div>
                          ) : (
                            <a href={msg.fileUrl} target="_blank" rel="noreferrer" className="text-indigo-400 hover:underline">
                              Download Attachment
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {activeTypingUser && (
              <div className="flex items-center space-x-2 text-[10px] text-slate-400 pl-8">
                <span className="animate-pulse">{activeTypingUser} is typing...</span>
              </div>
            )}
            <div ref={bottomRef}></div>
          </div>

          {/* Form */}
          <form onSubmit={handleSend} className="p-4 border-t dark:border-slate-800/80 bg-white dark:bg-slate-900/60 flex items-center space-x-3">
            <div className="flex space-x-1">
              <button
                type="button"
                onClick={() => triggerEmoji('👍')}
                className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-xs"
              >
                👍
              </button>
              <button
                type="button"
                onClick={() => triggerEmoji('🔥')}
                className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-xs"
              >
                🔥
              </button>
            </div>

            <input
              type="text"
              placeholder="Type your message..."
              value={text}
              onChange={handleInputChange}
              className="flex-1 px-4 py-2 border rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 bg-transparent focus:outline-none"
            />

            <button
              type="submit"
              className="p-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow shadow-indigo-600/10 active:scale-95 transition-all"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      ) : (
        <div className="flex-1 flex flex-col justify-center items-center text-slate-400 space-y-2 bg-slate-50/50 dark:bg-slate-900/15">
          <Send className="h-10 w-1/12 text-slate-300" />
          <h4 className="font-bold text-sm">Select a Conversation</h4>
          <p className="text-[10px] text-slate-400">Click a private user or class group chatroom to start messaging.</p>
        </div>
      )}
    </div>
  );
};
