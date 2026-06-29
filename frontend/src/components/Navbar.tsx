import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';
import { Bell, Sun, Moon, Check, Sparkles, LogOut } from 'lucide-react';

interface NavbarProps {
  currentTab: string;
}

interface NotificationItem {
  _id: string;
  title: string;
  body: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);

  const getTitle = () => {
    switch (currentTab) {
      case 'dashboard': return 'Dashboard';
      case 'chat': return 'Real-time Chatroom';
      case 'forum': return 'Discussion Forum';
      case 'timetable': return 'Timetable & Schedule';
      case 'assignments': return 'Assignments Manager';
      case 'attendance': return 'Attendance Analytics';
      case 'notices': return 'Notice Board';
      case 'notes': return 'Notes Library';
      case 'placements': return 'Placement Portal & AI Interview';
      case 'events': return 'Campus Events & Tickets';
      case 'lostfound': return 'Lost & Found Tracker';
      case 'polls': return 'Surveys & Polls';
      case 'calendar': return 'Academic Calendar';
      case 'settings': return 'System Settings';
      default: return 'AIPowered CampusConnector';
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/general/notifications');
      setNotifications(res.data.notifications || []);
      setUnreadCount(res.data.unreadCount || 0);
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    }
  };

  useEffect(() => {
    if (!user) return;
    fetchNotifications();
    // Poll notifications every 30s
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [user]);

  const markAllAsRead = async () => {
    try {
      await api.post('/general/notifications/read');
      setUnreadCount(0);
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <header className="h-16 glass-panel fixed top-0 right-0 left-64 z-20 flex items-center justify-between px-6 border-b">
      {/* Tab Title */}
      <div className="flex items-center space-x-2">
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 capitalize">{getTitle()}</h2>
        <span className="h-4 w-[1px] bg-slate-300 dark:bg-slate-700"></span>
        <div className="flex items-center space-x-1 text-xs text-slate-400 dark:text-slate-500 font-medium">
          <span>AIPowered CampusConnector</span>
          <span>/</span>
          <span className="capitalize">{user?.role}</span>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="flex items-center space-x-4">
        {/* Gemini API Indicator Badge */}
        <div className="hidden md:flex items-center space-x-1.5 px-3 py-1 bg-indigo-500/10 text-indigo-500 rounded-full border border-indigo-500/25">
          <Sparkles className="h-3.5 w-3.5 animate-pulse" />
          <span className="text-[10px] font-extrabold uppercase tracking-wider">Gemini Active</span>
        </div>

        {/* Theme Toggler */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all duration-200"
          title="Toggle Theme"
        >
          {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
        </button>

        {/* Logout Button */}
        <button
          onClick={logout}
          className="p-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/20 text-red-500 hover:text-red-600 dark:hover:text-red-400 transition-all duration-200"
          title="Log Out"
        >
          <LogOut className="h-5 w-5" />
        </button>

        {/* Notifications Alert Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all duration-200 relative"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 h-4 w-4 bg-indigo-600 text-[10px] text-white font-extrabold rounded-full flex items-center justify-center animate-bounce">
                {unreadCount}
              </span>
            )}
          </button>

          {showDropdown && (
            <div className="absolute right-0 mt-3 w-80 glass-card rounded-2xl overflow-hidden shadow-2xl border p-2 z-50">
              <div className="flex items-center justify-between px-3 py-2 border-b border-slate-200 dark:border-slate-800/80 mb-2">
                <h4 className="text-xs font-extrabold uppercase tracking-wide text-slate-400">Notifications</h4>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="flex items-center space-x-1 text-[10px] font-bold text-indigo-500 hover:underline"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Mark all read</span>
                  </button>
                )}
              </div>

              <div className="max-h-64 overflow-y-auto space-y-1.5">
                {notifications.length === 0 ? (
                  <div className="text-center py-6 text-xs text-slate-400">No notifications yet.</div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n._id}
                      className={`p-3 rounded-xl transition-all duration-200 text-xs border ${
                        n.isRead
                          ? 'bg-transparent border-transparent text-slate-500'
                          : 'bg-indigo-500/5 border-indigo-500/10 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <h5 className="font-semibold mb-0.5">{n.title}</h5>
                      <p className="line-clamp-2 leading-relaxed">{n.body}</p>
                      <span className="text-[9px] text-slate-400 font-medium block mt-1">
                        {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User profile bubble */}
        <div className="flex items-center space-x-2 border-l pl-4 dark:border-slate-800">
          <div className="text-right hidden md:block">
            <span className="text-xs font-semibold block leading-tight">{user?.name}</span>
            <span className="text-[10px] text-slate-400 block font-medium capitalize">{user?.department} Dept</span>
          </div>
          <img
            src={user?.profilePhoto}
            alt={user?.name}
            className="h-9 w-9 rounded-full object-cover ring-2 ring-indigo-500/20"
          />
        </div>
      </div>
    </header>
  );
};
