import React from 'react';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  MessageSquare,
  Users,
  Calendar,
  FileText,
  CheckSquare,
  Megaphone,
  Briefcase,
  BookOpen,
  HelpCircle,
  BarChart3,
  CalendarRange,
  LogOut,
  Sparkles,
  Settings,
  BookMarked
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  setTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentTab, setTab }) => {
  const { user, logout } = useAuth();

  if (!user) return null;

  // Navigation schema based on Roles
  const getNavItems = () => {
    const common = [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'chat', label: 'Realtime Chat', icon: MessageSquare },
      { id: 'forum', label: 'Discussion Forum', icon: Users },
      { id: 'notices', label: 'Notice Board', icon: Megaphone },
    ];

    if (user.role === 'student') {
      return [
        ...common,
        { id: 'deptchat', label: 'Department Chat', icon: MessageSquare },
        { id: 'timetable', label: 'Timetable', icon: Calendar },
        { id: 'assignments', label: 'Assignments', icon: FileText },
        { id: 'attendance', label: 'Attendance Check', icon: CheckSquare },
        { id: 'notes', label: 'Notes Library', icon: BookOpen },
        { id: 'placements', label: 'Placements & AI', icon: Briefcase },
        { id: 'events', label: 'Campus Events', icon: BookMarked },
        { id: 'lostfound', label: 'Lost & Found', icon: HelpCircle },
        { id: 'polls', label: 'Poll Surveys', icon: BarChart3 },
        { id: 'calendar', label: 'Acad Calendar', icon: CalendarRange },
      ];
    }

    if (user.role === 'faculty') {
      return [
        ...common,
        { id: 'timetable', label: 'Upload Timetable', icon: Calendar },
        { id: 'assignments', label: 'Manage Assignments', icon: FileText },
        { id: 'attendance', label: 'Mark Attendance', icon: CheckSquare },
        { id: 'notes', label: 'Upload Notes', icon: BookOpen },
        { id: 'polls', label: 'Manage Polls', icon: BarChart3 },
        { id: 'calendar', label: 'Acad Calendar', icon: CalendarRange },
      ];
    }

    if (user.role === 'placement') {
      return [
        ...common,
        { id: 'placements', label: 'Placement Drives', icon: Briefcase },
        { id: 'calendar', label: 'Acad Calendar', icon: CalendarRange },
      ];
    }

    // Admin
    return [
      ...common,
      { id: 'timetable', label: 'Timetable Control', icon: Calendar },
      { id: 'assignments', label: 'Assignments Control', icon: FileText },
      { id: 'placements', label: 'Placements Board', icon: Briefcase },
      { id: 'events', label: 'Events Control', icon: BookMarked },
      { id: 'polls', label: 'Polls Manager', icon: BarChart3 },
      { id: 'settings', label: 'Settings', icon: Settings },
    ];
  };

  const navItems = getNavItems();

  return (
    <div className="w-64 h-screen glass-panel flex flex-col justify-between p-4 border-r fixed left-0 top-0 z-30 select-none">
      <div>
        {/* Logo Banner */}
        <div className="flex items-center space-x-2 px-3 py-4 mb-4">
          <div className="p-2 bg-indigo-600 rounded-xl text-white shadow-lg shadow-indigo-500/30">
            <Sparkles className="h-6 w-6 animate-pulse" />
          </div>
          <div>
            <h1 className="font-extrabold text-base bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
              AIPowered CampusConnector
            </h1>
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              AI Co-Pilot Platform
            </span>
          </div>
        </div>

        {/* Scrollable Nav list */}
        <nav className="space-y-1 max-h-[70vh] overflow-y-auto pr-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl transition-all duration-200 text-sm font-medium ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25 scale-[1.02]'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-600'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* User Info / Log out */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800/80">
        <div className="flex items-center space-x-3 px-3 py-2 mb-3">
          <img
            src={user.profilePhoto}
            alt={user.name}
            className="w-10 h-10 rounded-full object-cover ring-2 ring-indigo-500/20"
          />
          <div className="overflow-hidden">
            <h4 className="text-sm font-semibold truncate">{user.name}</h4>
            <span className="text-xs text-indigo-500 font-bold capitalize">{user.role}</span>
          </div>
        </div>

        <button
          onClick={logout}
          className="w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all duration-200"
        >
          <LogOut className="h-4 w-4" />
          <span>Log Out</span>
        </button>
      </div>
    </div>
  );
};
