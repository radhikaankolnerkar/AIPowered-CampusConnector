import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { CardSkeleton, ListSkeleton } from '../components/Skeletons';
import {
  CalendarDays,
  FileCheck,
  Award,
  Sparkles,
  TrendingUp,
  ArrowUpRight,
  Clock,
  ExternalLink,
  BookOpen,
  Sun,
  CloudSun,
  Users
} from 'lucide-react';

interface TimetableSlot {
  day: string;
  subject: string;
  faculty: string;
  startTime: string;
  endTime: string;
  room: string;
}

export const StudentDashboard: React.FC<{ setTab: (tab: string) => void }> = ({ setTab }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [todaySlots, setTodaySlots] = useState<TimetableSlot[]>([]);
  const [tomorrowSlots, setTomorrowSlots] = useState<TimetableSlot[]>([]);
  const [stats, setStats] = useState({
    attendance: 78,
    classesCanMiss: 2,
    pendingAssignments: 3,
    upcomingEventsCount: 2
  });
  const [latestNotices, setLatestNotices] = useState<any[]>([]);
  const [aiTip, setAiTip] = useState('Organize your schedule: you have 3 assignments due within 4 days.');

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Load timetable
        const ttRes = await api.get('/academic/timetable/my');
        const slots = ttRes.data.timetable?.slots || [];
        
        // Resolve days
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const todayDay = days[new Date().getDay()];
        const tomorrowDay = days[(new Date().getDay() + 1) % 7];

        setTodaySlots(slots.filter((s: TimetableSlot) => s.day === todayDay));
        setTomorrowSlots(slots.filter((s: TimetableSlot) => s.day === tomorrowDay));

        // Load attendance info
        const attRes = await api.get('/academic/attendance/my');
        setStats({
          attendance: attRes.data.percentage || 78,
          classesCanMiss: attRes.data.classesCanMiss || 0,
          pendingAssignments: 3,
          upcomingEventsCount: 2
        });

        // Load notices
        const noticesRes = await api.get('/notices');
        setLatestNotices(noticesRes.data.notices?.slice(0, 3) || []);

        // Load AI Insights
        const recommendRes = await api.get('/notes/recommended');
        if (recommendRes.data.aiRecommendationMessage) {
          setAiTip(recommendRes.data.aiRecommendationMessage);
        }

      } catch (err) {
        console.error('Error loading dashboard data', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-32 bg-indigo-600/10 rounded-3xl animate-shimmer"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-800 p-8 text-white shadow-xl shadow-indigo-500/10">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 opacity-10 h-72 w-72 rounded-full border-[20px] border-white"></div>
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center space-x-2">
              <Sparkles className="h-5 w-5 text-indigo-300 animate-spin" />
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-200">AIPowered CampusConnector Co-Pilot</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">Welcome Back, {user?.name}!</h1>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[10px] uppercase font-bold text-indigo-100 bg-white/5 p-3 rounded-2xl border border-white/10 max-w-xl">
              <div>Dept: <span className="text-white block font-black text-xs mt-0.5">{user?.department || 'CSE'}</span></div>
              <div>Sem: <span className="text-white block font-black text-xs mt-0.5">{user?.semester || '1'}</span></div>
              <div>Sec: <span className="text-white block font-black text-xs mt-0.5">{user?.section || 'A'}</span></div>
              <div>Enroll: <span className="text-white block font-black text-xs mt-0.5">{user?.enrollmentNumber || 'N/A'}</span></div>
            </div>
          </div>
          <div className="flex flex-col items-start md:items-end space-y-3 justify-center md:border-l md:border-white/10 md:pl-6">
            <div className="text-left md:text-right">
              <span className="text-xs font-extrabold block text-indigo-200">{currentTime.toDateString()}</span>
              <span className="text-lg font-black block tracking-wider">{currentTime.toLocaleTimeString()}</span>
            </div>
            <div className="flex items-center space-x-2 bg-white/10 px-3.5 py-1.5 rounded-full border border-white/15">
              <CloudSun className="h-4 w-4 text-amber-300 animate-pulse" />
              <span className="text-[10px] font-extrabold tracking-wide">Indore: 28°C • Partly Cloudy</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Core KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Attendance card */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between hover:scale-[1.02] transition-all duration-300 cursor-pointer" onClick={() => setTab('attendance')}>
          <div className="flex justify-between items-start">
            <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-600 dark:text-indigo-400">
              <FileCheck className="h-6 w-6" />
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Semester Attendance</span>
          </div>
          <div className="mt-4">
            <h2 className="text-3xl font-black">{stats.attendance}%</h2>
            <div className="flex items-center space-x-1.5 mt-1.5">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
              <span className="text-xs text-emerald-500 font-semibold">Healthy status</span>
            </div>
          </div>
        </div>

        {/* AI Predictor warning card */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between hover:scale-[1.02] transition-all duration-300 cursor-pointer" onClick={() => setTab('attendance')}>
          <div className="flex justify-between items-start">
            <div className="p-3 bg-rose-500/10 rounded-xl text-rose-600 dark:text-rose-400">
              <Clock className="h-6 w-6" />
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">AI Miss Limit</span>
          </div>
          <div className="mt-4">
            <h2 className="text-3xl font-black">{stats.classesCanMiss} Classes</h2>
            <p className="text-xs text-slate-400 mt-1.5">Safe to skip and remain above 75% limit</p>
          </div>
        </div>

        {/* Pending Assignments */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between hover:scale-[1.02] transition-all duration-300 cursor-pointer" onClick={() => setTab('assignments')}>
          <div className="flex justify-between items-start">
            <div className="p-3 bg-amber-500/10 rounded-xl text-amber-600 dark:text-amber-400">
              <CalendarDays className="h-6 w-6" />
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Due Tasks</span>
          </div>
          <div className="mt-4">
            <h2 className="text-3xl font-black">{stats.pendingAssignments} Pending</h2>
            <p className="text-xs text-slate-400 mt-1.5">Upcoming task submissions</p>
          </div>
        </div>

        {/* CGPA */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between hover:scale-[1.02] transition-all duration-300">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-purple-500/10 rounded-xl text-purple-600 dark:text-purple-400">
              <Award className="h-6 w-6" />
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Target Grade</span>
          </div>
          <div className="mt-4">
            <h2 className="text-3xl font-black">{user?.studentProfile?.cgpa || '8.5'} CGPA</h2>
            <p className="text-xs text-slate-400 mt-1.5">Cumulative grading score</p>
          </div>
        </div>
      </div>

      {/* AI Suggestion Banner */}
      <div className="glass-card p-5 rounded-2xl border border-indigo-500/25 flex items-center space-x-4 bg-indigo-500/5">
        <div className="p-2.5 bg-indigo-600 rounded-xl text-white">
          <Sparkles className="h-5 w-5 animate-pulse" />
        </div>
        <div className="flex-1">
          <h4 className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wide">AI Recommendation Co-Pilot</h4>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">{aiTip}</p>
        </div>
      </div>

      {/* Grid of details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Schedule Card */}
        <div className="glass-card p-6 rounded-2xl flex flex-col">
          <div className="flex justify-between items-center pb-4 border-b border-slate-200 dark:border-slate-800">
            <h3 className="font-bold flex items-center space-x-2">
              <Clock className="h-5 w-5 text-indigo-500" />
              <span>Today's Classes</span>
            </h3>
            <button onClick={() => setTab('timetable')} className="text-xs text-indigo-500 font-bold hover:underline flex items-center space-x-1">
              <span>Full Schedule</span>
              <ExternalLink className="h-3 w-3" />
            </button>
          </div>

          <div className="mt-4 flex-1 space-y-3">
            {todaySlots.length === 0 ? (
              <div className="text-center py-12 text-sm text-slate-400">No classes scheduled for today. Enjoy your day!</div>
            ) : (
              todaySlots.map((slot, idx) => (
                <div key={idx} className="flex justify-between items-center p-3 rounded-xl hover:bg-slate-100/50 dark:hover:bg-slate-800/40 transition-colors border">
                  <div>
                    <h4 className="text-xs font-bold">{slot.subject}</h4>
                    <span className="text-[10px] text-slate-400">{slot.faculty} • Room {slot.room}</span>
                  </div>
                  <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-[10px] font-semibold text-slate-600 dark:text-slate-400">
                    {slot.startTime} - {slot.endTime}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Notices Board */}
        <div className="glass-card p-6 rounded-2xl flex flex-col">
          <div className="flex justify-between items-center pb-4 border-b border-slate-200 dark:border-slate-800">
            <h3 className="font-bold flex items-center space-x-2">
              <BookOpen className="h-5 w-5 text-indigo-500" />
              <span>Latest Notices</span>
            </h3>
            <button onClick={() => setTab('notices')} className="text-xs text-indigo-500 font-bold hover:underline">
              <span>View All</span>
            </button>
          </div>

          <div className="mt-4 flex-1 space-y-4">
            {latestNotices.length === 0 ? (
              <div className="text-center py-12 text-sm text-slate-400">No recent notices published.</div>
            ) : (
              latestNotices.map((notice) => (
                <div key={notice._id} className="space-y-1.5 p-3.5 border rounded-xl hover:bg-slate-100/30 dark:hover:bg-slate-800/20 cursor-pointer" onClick={() => setTab('notices')}>
                  <div className="flex justify-between items-start">
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">{notice.title}</h4>
                    <span className="text-[9px] text-slate-400 font-medium">
                      {new Date(notice.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">{notice.content}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Department Hub lounge card */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between border border-indigo-500/25 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 hover:scale-[1.01] transition-transform duration-300">
          <div>
            <div className="flex justify-between items-center pb-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="font-bold flex items-center space-x-2">
                <Users className="h-5 w-5 text-indigo-500 animate-pulse" />
                <span>Department Hub</span>
              </h3>
              <span className="px-2 py-0.5 bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-500 text-[8px] font-black rounded-full uppercase tracking-wider">
                Active
              </span>
            </div>
            
            <div className="mt-4 space-y-3.5">
              <div className="p-3 bg-white dark:bg-slate-900/60 rounded-xl border border-slate-100 dark:border-slate-800/40">
                <span className="text-[9px] uppercase font-bold text-slate-400">Current Room</span>
                <h4 className="text-xs font-black text-slate-800 dark:text-slate-200 mt-0.5">
                  {user?.department || 'CSE'} Department Lounge
                </h4>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Connect directly with fellow students and faculty members in the {user?.department || 'CSE'} department. Share files, ask doubts, and discuss academic topics in real-time.
              </p>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800/60">
            <button 
              onClick={() => setTab('deptchat')}
              className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all duration-300 active:scale-95 flex items-center justify-center space-x-2 shadow-md shadow-indigo-600/15"
            >
              <span>Join Lounge Chat</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
