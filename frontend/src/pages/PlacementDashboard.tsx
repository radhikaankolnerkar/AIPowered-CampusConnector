import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { CardSkeleton } from '../components/Skeletons';
import {
  Sparkles,
  Briefcase,
  Users,
  Calendar,
  Award,
  PlusCircle,
  TrendingUp,
  Clock
} from 'lucide-react';

export const PlacementDashboard: React.FC<{ setTab: (tab: string) => void }> = ({ setTab }) => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    activeCompanies: 12,
    totalRegistered: 480,
    interviewsScheduled: 18,
    placedStudents: 142
  });
  const [jobs, setJobs] = useState<any[]>([]);

  useEffect(() => {
    const fetchPlacementData = async () => {
      try {
        setLoading(true);
        // Load placement jobs count
        const jobsRes = await api.get('/placements/jobs');
        setJobs(jobsRes.data.jobs?.slice(0, 3) || []);

        setStats({
          activeCompanies: Math.max(12, jobsRes.data.jobs?.length || 0),
          totalRegistered: 512,
          interviewsScheduled: 24,
          placedStudents: 156
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPlacementData();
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
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-800 p-8 text-white shadow-xl">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 opacity-10 h-72 w-72 rounded-full border-[20px] border-white"></div>
        <div className="relative z-10">
          <div className="flex items-center space-x-2 mb-2">
            <Sparkles className="h-5 w-5 text-indigo-200 animate-spin" />
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-200">Placement Cell Portal</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight mb-2">Campus Placement Board</h1>
          <p className="text-indigo-100 max-w-xl text-sm leading-relaxed">
            Manage active placement drives, filter candidate rosters based on CGPA thresholds, schedule technical mock tests, and logs placements offers.
          </p>
        </div>
      </div>

      {/* Stats Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Active Companies */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between hover:scale-[1.02] transition-all duration-300">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-600 dark:text-emerald-400">
              <Briefcase className="h-6 w-6" />
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Active Recruits</span>
          </div>
          <div className="mt-4">
            <h2 className="text-3xl font-black">{stats.activeCompanies} Companies</h2>
            <p className="text-xs text-slate-400 mt-1.5">Actively hiring drives</p>
          </div>
        </div>

        {/* Registered */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between hover:scale-[1.02] transition-all duration-300">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-600 dark:text-indigo-400">
              <Users className="h-6 w-6" />
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Roster Registers</span>
          </div>
          <div className="mt-4">
            <h2 className="text-3xl font-black">{stats.totalRegistered} Candidates</h2>
            <p className="text-xs text-slate-400 mt-1.5">Students on active portal</p>
          </div>
        </div>

        {/* Interviews scheduled */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between hover:scale-[1.02] transition-all duration-300">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-amber-500/10 rounded-xl text-amber-600 dark:text-amber-400">
              <Clock className="h-6 w-6" />
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Interviews Today</span>
          </div>
          <div className="mt-4">
            <h2 className="text-3xl font-black">{stats.interviewsScheduled} Rounds</h2>
            <p className="text-xs text-slate-400 mt-1.5">Active tech interviews</p>
          </div>
        </div>

        {/* Placed count */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between hover:scale-[1.02] transition-all duration-300">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-purple-500/10 rounded-xl text-purple-600 dark:text-purple-400">
              <Award className="h-6 w-6" />
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Placed Roster</span>
          </div>
          <div className="mt-4">
            <h2 className="text-3xl font-black">{stats.placedStudents} Students</h2>
            <div className="flex items-center space-x-1.5 mt-1.5">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
              <span className="text-xs text-emerald-500 font-semibold">+12 this week</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Placement drives */}
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl space-y-4">
          <div className="flex justify-between items-center border-b pb-4">
            <h3 className="font-bold text-xs uppercase text-slate-400">Recent Job Drives</h3>
            <button onClick={() => setTab('placements')} className="text-xs text-indigo-500 font-bold hover:underline">View All</button>
          </div>

          <div className="space-y-3">
            {jobs.length === 0 ? (
              <div className="text-center py-10 text-xs text-slate-400">No recent job posts.</div>
            ) : (
              jobs.map((job) => (
                <div key={job._id} className="p-4 border rounded-xl hover:bg-slate-100/50 dark:hover:bg-slate-800/10 flex justify-between items-center">
                  <div>
                    <h4 className="text-xs font-bold">{job.company}</h4>
                    <span className="text-[10px] text-slate-400">{job.role} • Min CGPA: {job.eligibilityCGPA}</span>
                  </div>
                  <span className="px-3 py-1 bg-emerald-500/10 text-emerald-500 rounded-lg text-[10px] font-bold">
                    {job.packageLPA} LPA
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Placement Actions */}
        <div className="glass-card p-6 rounded-2xl space-y-4">
          <h3 className="font-bold text-xs uppercase text-slate-400 border-b pb-4">Placement Actions</h3>
          <div className="space-y-3">
            <button
              onClick={() => setTab('placements')}
              className="w-full flex items-center space-x-3 p-3 border rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/40 text-left transition-colors"
            >
              <div className="p-2 bg-indigo-500/10 text-indigo-500 rounded-lg"><PlusCircle className="h-4 w-4" /></div>
              <div>
                <h4 className="text-xs font-bold">Post Hiring Drive</h4>
                <p className="text-[9px] text-slate-400">Create company registration board</p>
              </div>
            </button>

            <button
              onClick={() => setTab('chat')}
              className="w-full flex items-center space-x-3 p-3 border rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/40 text-left transition-colors"
            >
              <div className="p-2 bg-emerald-500/10 text-emerald-500 rounded-lg"><Calendar className="h-4 w-4" /></div>
              <div>
                <h4 className="text-xs font-bold">Schedule Interview</h4>
                <p className="text-[9px] text-slate-400">Setup slots and invite students</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
