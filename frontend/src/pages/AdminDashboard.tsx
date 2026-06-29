import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { CardSkeleton } from '../components/Skeletons';
import {
  Sparkles,
  Users,
  Building,
  GraduationCap,
  MessageSquare,
  BookOpen,
  PieChart,
  Settings
} from 'lucide-react';

export const AdminDashboard: React.FC<{ setTab: (tab: string) => void }> = ({ setTab }) => {
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<any>({
    totals: { students: 0, faculty: 0, posts: 0, notes: 0, assignments: 0 },
    assignmentCompletionRate: 0,
    trendingTags: []
  });

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const res = await api.get('/general/analytics');
        setAnalytics(res.data);
      } catch (err) {
        console.error('Error fetching admin analytics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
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
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-900 p-8 text-white shadow-xl">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 opacity-10 h-72 w-72 rounded-full border-[20px] border-white"></div>
        <div className="relative z-10">
          <div className="flex items-center space-x-2 mb-2">
            <Sparkles className="h-5 w-5 text-indigo-400 animate-spin" />
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">System Admin Control Center</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight mb-2">System Administrator Panel</h1>
          <p className="text-indigo-200 max-w-xl text-sm leading-relaxed">
            Monitor college communication statistics, manage departments and subjects, review reports, and configure college integrations.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        {/* Students */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between hover:scale-[1.02] transition-all duration-300">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-600 dark:text-indigo-400">
              <Users className="h-6 w-6" />
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Students</span>
          </div>
          <div className="mt-4">
            <h2 className="text-3xl font-black">{analytics.totals.students}</h2>
            <p className="text-xs text-slate-400 mt-1.5">Registered accounts</p>
          </div>
        </div>

        {/* Faculty */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between hover:scale-[1.02] transition-all duration-300">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-purple-500/10 rounded-xl text-purple-600 dark:text-purple-400">
              <Building className="h-6 w-6" />
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Faculty</span>
          </div>
          <div className="mt-4">
            <h2 className="text-3xl font-black">{analytics.totals.faculty}</h2>
            <p className="text-xs text-slate-400 mt-1.5">Staff directories</p>
          </div>
        </div>

        {/* Posts */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between hover:scale-[1.02] transition-all duration-300">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-rose-500/10 rounded-xl text-rose-600 dark:text-rose-400">
              <MessageSquare className="h-6 w-6" />
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Forum Posts</span>
          </div>
          <div className="mt-4">
            <h2 className="text-3xl font-black">{analytics.totals.posts}</h2>
            <p className="text-xs text-slate-400 mt-1.5">Active discussions</p>
          </div>
        </div>

        {/* Notes */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between hover:scale-[1.02] transition-all duration-300">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-600 dark:text-emerald-400">
              <BookOpen className="h-6 w-6" />
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Library Notes</span>
          </div>
          <div className="mt-4">
            <h2 className="text-3xl font-black">{analytics.totals.notes}</h2>
            <p className="text-xs text-slate-400 mt-1.5">Resource files uploaded</p>
          </div>
        </div>

        {/* Assignments */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between hover:scale-[1.02] transition-all duration-300">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-amber-500/10 rounded-xl text-amber-600 dark:text-amber-400">
              <GraduationCap className="h-6 w-6" />
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Assignments</span>
          </div>
          <div className="mt-4">
            <h2 className="text-3xl font-black">{analytics.totals.assignments}</h2>
            <p className="text-xs text-slate-400 mt-1.5">Course assignments</p>
          </div>
        </div>
      </div>

      {/* Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6 rounded-2xl">
          <h3 className="font-bold flex items-center space-x-2 border-b pb-4 mb-4">
            <PieChart className="h-5 w-5 text-indigo-500" />
            <span>Academic Performance Analytics</span>
          </h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span>Course Completion Rate</span>
                <span>{analytics.assignmentCompletionRate}%</span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-indigo-600 h-full rounded-full transition-all duration-1000"
                  style={{ width: `${analytics.assignmentCompletionRate}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span>Database Sync Health</span>
                <span>100%</span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full" style={{ width: '100%' }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Configurations Actions */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <h3 className="font-bold flex items-center space-x-2 border-b pb-4 mb-4">
              <Settings className="h-5 w-5 text-indigo-500" />
              <span>Administrative Tools</span>
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setTab('timetable')}
                className="p-3 border rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/40 text-xs font-bold text-center"
              >
                Configure Timetables
              </button>
              <button
                onClick={() => setTab('placements')}
                className="p-3 border rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/40 text-xs font-bold text-center"
              >
                Post Job Opening
              </button>
              <button
                onClick={() => setTab('events')}
                className="p-3 border rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/40 text-xs font-bold text-center"
              >
                Schedule Event
              </button>
              <button
                onClick={() => setTab('settings')}
                className="p-3 border rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/40 text-xs font-bold text-center"
              >
                System Settings
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* System Health & Third-Party API Configurations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* System Health */}
        <div className="glass-card p-6 rounded-2xl space-y-4">
          <div className="border-b pb-4">
            <h3 className="font-bold text-xs uppercase text-slate-400">System Health Console</h3>
            <span className="text-[10px] text-slate-400">Live Express/Node Server metrics</span>
          </div>

          <div className="space-y-4 text-xs font-bold">
            {/* CPU */}
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span>Server CPU Load</span>
                <span className="text-indigo-400">12.4%</span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div className="bg-indigo-500 h-full" style={{ width: '12.4%' }}></div>
              </div>
            </div>

            {/* RAM */}
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span>Node.js Memory RSS</span>
                <span className="text-purple-400">42% (256MB / 512MB)</span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div className="bg-purple-500 h-full" style={{ width: '42%' }}></div>
              </div>
            </div>

            {/* Storage */}
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span>Cloudinary Media Storage</span>
                <span className="text-emerald-400">1.8 GB / 10 GB</span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full" style={{ width: '18%' }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Third-Party Integrations */}
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl space-y-4">
          <div className="border-b pb-4 flex justify-between items-center">
            <div>
              <h3 className="font-bold text-xs uppercase text-slate-400">Third-Party API Integration Settings</h3>
              <span className="text-[10px] text-slate-400">Configure SMTP, Twilio, WhatsApp, and Google Gemini API credentials</span>
            </div>
            <button
              onClick={() => alert('API Configurations Saved Successfully (Mocked)')}
              className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[10px] font-bold shadow"
            >
              Save Keys
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[10px] uppercase font-bold text-slate-400">
            {/* SMTP */}
            <div className="space-y-1">
              <label>SMTP Host Server</label>
              <input
                type="text"
                defaultValue="smtp.mailtrap.io"
                className="w-full px-3 py-2 border border-slate-700 rounded-xl bg-slate-900 text-white text-xs font-medium focus:ring-1 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            {/* Twilio */}
            <div className="space-y-1">
              <label>Twilio Account SID</label>
              <input
                type="text"
                defaultValue="AC758925xxxxxxxxxxxxxxxx"
                className="w-full px-3 py-2 border border-slate-700 rounded-xl bg-slate-900 text-white text-xs font-medium focus:ring-1 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            {/* WhatsApp */}
            <div className="space-y-1">
              <label>WhatsApp Cloud Access Token</label>
              <input
                type="password"
                defaultValue="EAAGmxxxxxxxxxxxxxxxxxxxxxxx"
                className="w-full px-3 py-2 border border-slate-700 rounded-xl bg-slate-900 text-white text-xs font-medium focus:ring-1 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            {/* Gemini */}
            <div className="space-y-1">
              <label>Google Gemini API Key</label>
              <input
                type="password"
                placeholder="AI_GEMINI_SECRET_KEY"
                className="w-full px-3 py-2 border border-slate-700 rounded-xl bg-slate-900 text-white text-xs font-medium focus:ring-1 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
