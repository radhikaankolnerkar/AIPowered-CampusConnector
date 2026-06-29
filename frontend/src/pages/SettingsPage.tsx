import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { ShieldCheck, User, Save, Sparkles, Award } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [profilePhoto, setProfilePhoto] = useState(user?.profilePhoto || '');
  
  // Student specific settings
  const [bio, setBio] = useState(user?.studentProfile?.bio || '');
  const [skills, setSkills] = useState(user?.studentProfile?.skills?.join(', ') || '');
  
  // Faculty specific settings
  const [officeHours, setOfficeHours] = useState(user?.facultyProfile?.officeHours || '');

  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      
      const payload: any = {
        name,
        profilePhoto
      };

      if (user?.role === 'student') {
        payload.studentProfile = {
          ...user.studentProfile,
          bio,
          skills: skills.split(',').map((s: string) => s.trim()).filter(Boolean)
        };
      } else if (user?.role === 'faculty') {
        payload.facultyProfile = {
          ...user.facultyProfile,
          officeHours
        };
      }

      // Simple mock API update call or mock-save profile local updates
      const updatedUser = {
        ...user!,
        name,
        profilePhoto,
        studentProfile: user?.role === 'student' ? {
          ...user.studentProfile!,
          bio,
          skills: skills.split(',').map((s: string) => s.trim()).filter(Boolean)
        } : undefined,
        facultyProfile: user?.role === 'faculty' ? {
          ...user.facultyProfile!,
          officeHours
        } : undefined
      };

      updateUser(updatedUser);
      alert('Profile updated successfully!');
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="glass-card p-6 rounded-3xl border">
        <h2 className="text-base font-extrabold flex items-center space-x-2 border-b pb-4 mb-6">
          <User className="h-5 w-5 text-indigo-500" />
          <span>Profile Customization</span>
        </h2>

        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div className="flex items-center space-x-4">
            <img src={profilePhoto} alt="Profile" className="w-14 h-14 rounded-full object-cover border-2 border-indigo-500/20" />
            <div className="flex-1 space-y-1">
              <label className="text-[9px] uppercase font-bold text-slate-400">Avatar Image Link URL</label>
              <input
                type="url"
                value={profilePhoto}
                onChange={(e) => setProfilePhoto(e.target.value)}
                className="w-full px-3 py-1.5 border rounded-xl bg-transparent focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[9px] uppercase font-bold text-slate-400">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-1.5 border rounded-xl bg-transparent focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[9px] uppercase font-bold text-slate-400">Email Address</label>
              <input
                type="email"
                disabled
                value={user?.email}
                className="w-full px-3 py-1.5 border rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500"
              />
            </div>
          </div>

          {user?.role === 'student' && (
            <>
              <div className="space-y-1">
                <label className="text-[9px] uppercase font-bold text-slate-400">Short Bio</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full px-3 py-1.5 border rounded-xl bg-transparent focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] uppercase font-bold text-slate-400">Technical Skills (comma separated)</label>
                <input
                  type="text"
                  placeholder="React, Python, AWS"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  className="w-full px-3 py-1.5 border rounded-xl bg-transparent focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </>
          )}

          {user?.role === 'faculty' && (
            <div className="space-y-1">
              <label className="text-[9px] uppercase font-bold text-slate-400">Office Advisory Hours</label>
              <input
                type="text"
                value={officeHours}
                onChange={(e) => setOfficeHours(e.target.value)}
                className="w-full px-3 py-1.5 border rounded-xl bg-transparent focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-600/40 text-white font-bold rounded-xl shadow-lg flex items-center justify-center space-x-1.5 active:scale-95 transition-all"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'Saving changes...' : 'Save Settings'}</span>
          </button>
        </form>
      </div>

      {/* Security Status Box */}
      <div className="glass-card p-4 rounded-2xl border border-indigo-500/10 bg-indigo-500/5 text-xs flex items-center space-x-3">
        <ShieldCheck className="h-6 w-6 text-indigo-500" />
        <div>
          <h4 className="font-extrabold uppercase text-[10px] tracking-wide text-indigo-500">College Account Verified</h4>
          <p className="text-slate-500 mt-0.5">Your email credentials have been authenticated via the college directory SSO database.</p>
        </div>
      </div>
    </div>
  );
};
