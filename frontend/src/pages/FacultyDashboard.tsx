import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { CardSkeleton } from '../components/Skeletons';
import {
  Sparkles,
  Users,
  FileCheck,
  BarChart3,
  Calendar,
  PlusCircle,
  Megaphone,
  BookOpen
} from 'lucide-react';

export const FacultyDashboard: React.FC<{ setTab: (tab: string) => void }> = ({ setTab }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    activeStudents: 42,
    assignmentsPosted: 6,
    activePolls: 2,
    todayClasses: 2
  });

  useEffect(() => {
    const fetchFacultyStats = async () => {
      try {
        setLoading(true);
        // Load assignments count
        const assignRes = await api.get('/assignments');
        const assignmentsCount = assignRes.data.assignments?.length || 0;

        // Load polls count
        const pollsRes = await api.get('/general/polls');
        const pollsCount = pollsRes.data.polls?.filter((p: any) => !p.isExpired).length || 0;

        setStats({
          activeStudents: 120,
          assignmentsPosted: assignmentsCount,
          activePolls: pollsCount,
          todayClasses: 3
        });
      } catch (err) {
        console.error('Error fetching faculty dashboard stats', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFacultyStats();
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
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-purple-600 via-indigo-600 to-indigo-800 p-8 text-white shadow-xl">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 opacity-10 h-72 w-72 rounded-full border-[20px] border-white"></div>
        <div className="relative z-10">
          <div className="flex items-center space-x-2 mb-2">
            <Sparkles className="h-5 w-5 text-indigo-300 animate-spin" />
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-200">Faculty Hub Portal</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight mb-2">Welcome Back, Professor {user?.name}!</h1>
          <p className="text-indigo-100 max-w-xl text-sm leading-relaxed">
            Manage your courses, grade incoming submissions, mark attendance sheets, and broadcast notices with AI translation tools.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between hover:scale-[1.02] transition-all duration-300">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-purple-500/10 rounded-xl text-purple-600 dark:text-purple-400">
              <Users className="h-6 w-6" />
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Enrolled Students</span>
          </div>
          <div className="mt-4">
            <h2 className="text-3xl font-black">{stats.activeStudents} Students</h2>
            <p className="text-xs text-slate-400 mt-1.5">Across assigned departments</p>
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between hover:scale-[1.02] transition-all duration-300 cursor-pointer" onClick={() => setTab('assignments')}>
          <div className="flex justify-between items-start">
            <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-600 dark:text-indigo-400">
              <FileCheck className="h-6 w-6" />
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Active Tasks</span>
          </div>
          <div className="mt-4">
            <h2 className="text-3xl font-black">{stats.assignmentsPosted} Posted</h2>
            <p className="text-xs text-slate-400 mt-1.5">Awaiting submissions/grading</p>
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between hover:scale-[1.02] transition-all duration-300 cursor-pointer" onClick={() => setTab('polls')}>
          <div className="flex justify-between items-start">
            <div className="p-3 bg-amber-500/10 rounded-xl text-amber-600 dark:text-amber-400">
              <BarChart3 className="h-6 w-6" />
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Surveys & Polls</span>
          </div>
          <div className="mt-4">
            <h2 className="text-3xl font-black">{stats.activePolls} Polls</h2>
            <p className="text-xs text-slate-400 mt-1.5">Gathering student feedback</p>
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between hover:scale-[1.02] transition-all duration-300 cursor-pointer" onClick={() => setTab('timetable')}>
          <div className="flex justify-between items-start">
            <div className="p-3 bg-teal-500/10 rounded-xl text-teal-600 dark:text-teal-400">
              <Calendar className="h-6 w-6" />
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Today's Lectures</span>
          </div>
          <div className="mt-4">
            <h2 className="text-3xl font-black">{stats.todayClasses} Lectures</h2>
            <p className="text-xs text-slate-400 mt-1.5">Assigned lecture rooms</p>
          </div>
        </div>
      </div>

      {/* Quick Action Matrix Panel */}
      <div className="glass-card p-6 rounded-2xl">
        <h3 className="font-bold text-sm text-slate-400 uppercase tracking-wider mb-6">Faculty Action Hub</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Action 1 */}
          <button
            onClick={() => setTab('attendance')}
            className="flex items-center space-x-4 p-4 border rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/40 hover:border-indigo-500/30 transition-all duration-200 text-left"
          >
            <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-xl">
              <FileCheck className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold">Mark Attendance</h4>
              <p className="text-[10px] text-slate-400 mt-0.5">Log student attendance</p>
            </div>
          </button>

          {/* Action 2 */}
          <button
            onClick={() => setTab('assignments')}
            className="flex items-center space-x-4 p-4 border rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/40 hover:border-purple-500/30 transition-all duration-200 text-left"
          >
            <div className="p-3 bg-purple-500/10 text-purple-500 rounded-xl">
              <PlusCircle className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold">Post Assignment</h4>
              <p className="text-[10px] text-slate-400 mt-0.5">Create and set deadlines</p>
            </div>
          </button>

          {/* Action 3 */}
          <button
            onClick={() => setTab('notes')}
            className="flex items-center space-x-4 p-4 border rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/40 hover:border-emerald-500/30 transition-all duration-200 text-left"
          >
            <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold">Upload Note Resources</h4>
              <p className="text-[10px] text-slate-400 mt-0.5">PDFs, PPTs, or videos</p>
            </div>
          </button>

          {/* Action 4 */}
          <button
            onClick={() => setTab('notices')}
            className="flex items-center space-x-4 p-4 border rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/40 hover:border-amber-500/30 transition-all duration-200 text-left"
          >
            <div className="p-3 bg-amber-500/10 text-amber-500 rounded-xl">
              <Megaphone className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold">Publish Notice</h4>
              <p className="text-[10px] text-slate-400 mt-0.5">Automated AI summary</p>
            </div>
          </button>
        </div>
      </div>

      {/* Student Analytics & Quiz Management Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Student Analytics Panel */}
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl space-y-6">
          <div className="border-b pb-4">
            <h3 className="font-bold text-xs uppercase text-slate-400">Student Analytics Roster</h3>
            <span className="text-[10px] text-slate-400">Real-time engagement analysis</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Top Students */}
            <div className="space-y-3">
              <h4 className="text-xs font-black text-emerald-400 flex items-center space-x-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500 block"></span>
                <span>Top Performing Students</span>
              </h4>
              <div className="space-y-2.5">
                {[
                  { name: 'Rahul Sharma', cgpa: 9.8, attendance: '92%', roll: '0187CS211082' },
                  { name: 'Priya Patel', cgpa: 9.6, attendance: '95%', roll: '0187CS211075' },
                  { name: 'Siddharth Sen', cgpa: 9.4, attendance: '88%', roll: '0187CS211099' }
                ].map((std, idx) => (
                  <div key={idx} className="p-3 border border-slate-700/40 rounded-xl bg-slate-900/10 flex justify-between items-center text-xs">
                    <div>
                      <p className="font-bold text-slate-200">{std.name}</p>
                      <span className="text-[9px] text-slate-400">Roll: {std.roll}</span>
                    </div>
                    <div className="text-right text-[10px] font-bold">
                      <span className="text-emerald-400 block">CGPA: {std.cgpa}</span>
                      <span className="text-slate-400">Attd: {std.attendance}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Weak / At Risk Students */}
            <div className="space-y-3">
              <h4 className="text-xs font-black text-rose-400 flex items-center space-x-1.5">
                <span className="h-2 w-2 rounded-full bg-rose-500 block"></span>
                <span>At-Risk Students (Low Attendance)</span>
              </h4>
              <div className="space-y-2.5">
                {[
                  { name: 'Aman Verma', cgpa: 6.2, attendance: '58%', warning: 'Below 75%' },
                  { name: 'Karan Joshi', cgpa: 5.9, attendance: '62%', warning: 'Below 75%' },
                  { name: 'Sneha Rao', cgpa: 6.8, attendance: '52%', warning: 'Below 75%' }
                ].map((std, idx) => (
                  <div key={idx} className="p-3 border border-slate-700/40 rounded-xl bg-slate-900/10 flex justify-between items-center text-xs">
                    <div>
                      <p className="font-bold text-slate-200">{std.name}</p>
                      <span className="text-[9px] text-slate-400">CGPA: {std.cgpa}</span>
                    </div>
                    <div className="text-right text-[10px] font-bold">
                      <span className="text-rose-400 block">{std.warning}</span>
                      <span className="text-slate-400">Attd: {std.attendance}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Quiz Creator & Submissions */}
        <div className="glass-card p-6 rounded-2xl space-y-4">
          <div className="border-b pb-4">
            <h3 className="font-bold text-xs uppercase text-slate-400">Academic Quiz Center</h3>
            <span className="text-[10px] text-slate-400">Deploy MCQ, Coding, or Subjective assessments</span>
          </div>

          <div className="space-y-4">
            <div className="p-4 border rounded-xl space-y-2">
              <h4 className="text-xs font-bold text-slate-200">Active Test Portals</h4>
              <div className="space-y-2 text-[10px]">
                <div className="flex justify-between items-center p-2 bg-slate-900/20 border border-slate-800 rounded-lg">
                  <span>DBMS Normalization (MCQ)</span>
                  <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 rounded-md">8 submissions</span>
                </div>
                <div className="flex justify-between items-center p-2 bg-slate-900/20 border border-slate-800 rounded-lg">
                  <span>DSA Heap Sort (Coding)</span>
                  <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 rounded-md">14 submissions</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                const title = prompt('Enter Quiz Title:');
                const subject = prompt('Enter Subject Code:');
                const type = prompt('Enter Quiz Type (mcq/coding/subjective):');
                if (title && subject && type) {
                  api.post('/quizzes', {
                    title,
                    subject,
                    type,
                    questions: [{ questionText: 'Boilerplate question - edit later', options: ['A', 'B', 'C', 'D'], correctAnswer: 'A' }]
                  }).then(() => alert('Quiz posted successfully!'))
                    .catch((err) => alert(err.response?.data?.message || 'Failed to post quiz'));
                }
              }}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs shadow active:scale-95 transition-all text-center block"
            >
              Create New Quiz Portal
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
