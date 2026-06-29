import React, { useState, useRef, useEffect } from 'react';
import api from '../services/api';
import { Sparkles, X, Send, Bot, User, BrainCircuit } from 'lucide-react';

export const AICopilotDrawer: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ sender: 'user' | 'bot'; text: string }[]>([
    { sender: 'bot', text: "Hello! I am your AI Co-Pilot. Ask me about your timetable schedule, due assignments, or ask academic doubts in OS, DBMS, DSA, or CN!" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userText = input.trim();
    setMessages((prev) => [...prev, { sender: 'user', text: userText }]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.post('/ai/chatbot', { prompt: userText });
      setMessages((prev) => [...prev, { sender: 'bot', text: res.data.response }]);
    } catch (err) {
      setMessages((prev) => [...prev, { sender: 'bot', text: "Sorry, I couldn't reach the AI engine right now. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Trigger Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 h-12 w-12 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-full flex items-center justify-center shadow-lg hover:shadow-indigo-500/30 active:scale-95 transition-all z-40 group cursor-pointer"
        title="Open AI Co-Pilot"
      >
        <BrainCircuit className="h-6 w-6 group-hover:rotate-12 transition-transform duration-300" />
        <span className="absolute right-14 bg-indigo-950 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow uppercase border border-indigo-800">
          AI Co-Pilot
        </span>
      </button>

      {/* Slide-out Drawer */}
      {isOpen && (
        <div className="fixed inset-y-0 right-0 w-96 glass-card border-l shadow-2xl z-50 flex flex-col justify-between overflow-hidden">
          {/* Header */}
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-indigo-500/5">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-indigo-600 text-white rounded-lg">
                <Sparkles className="h-4 w-4 animate-spin" />
              </div>
              <div>
                <h3 className="font-extrabold text-xs">AI Academic Co-Pilot</h3>
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Gemini-1.5-Flash</span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-full border hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages list */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((m, idx) => {
              const isBot = m.sender === 'bot';
              return (
                <div key={idx} className={`flex ${isBot ? 'justify-start' : 'justify-end'} items-start space-x-2`}>
                  {isBot && (
                    <div className="p-1 bg-indigo-500/10 text-indigo-500 rounded-lg">
                      <Bot className="h-4 w-4" />
                    </div>
                  )}
                  <div className="max-w-[80%]">
                    <div
                      className={`p-3 rounded-2xl text-xs leading-relaxed whitespace-pre-line ${
                        isBot
                          ? 'bg-white dark:bg-slate-800 border rounded-tl-none text-slate-700 dark:text-slate-200'
                          : 'bg-indigo-600 text-white rounded-tr-none shadow-md shadow-indigo-600/10'
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex items-center space-x-2 text-[10px] text-slate-400 font-semibold pl-8">
                <Sparkles className="h-3.5 w-3.5 animate-spin text-indigo-500" />
                <span>AI Co-Pilot is thinking...</span>
              </div>
            )}
            <div ref={bottomRef}></div>
          </div>

          {/* Form */}
          <form onSubmit={handleSend} className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center space-x-2 bg-white dark:bg-slate-900/60">
            <input
              type="text"
              required
              placeholder="Ask anything..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 px-3 py-2 border rounded-xl text-xs bg-transparent focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
            <button
              type="submit"
              className="p-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow active:scale-95 transition-all"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
