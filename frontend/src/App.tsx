import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { SocketProvider } from './context/SocketContext';

import { AuthPage } from './pages/AuthPage';
import { Layout } from './components/Layout';
import { StudentDashboard } from './pages/StudentDashboard';
import { FacultyDashboard } from './pages/FacultyDashboard';
import { PlacementDashboard } from './pages/PlacementDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { ForumPage } from './pages/ForumPage';
import { ChatPage } from './pages/ChatPage';
import { DeptChatPage } from './pages/DeptChatPage';
import { SettingsPage } from './pages/SettingsPage';
import { AcademicModules } from './pages/AcademicModules';
import { AICopilotDrawer } from './components/AICopilotDrawer';

const AppContent: React.FC = () => {
  const { user, loading } = useAuth();
  const [tab, setTab] = useState('dashboard');

  if (loading) {
    return (
      <div className="min-h-screen bg-darkBg flex flex-col items-center justify-center space-y-4">
        <div className="h-10 w-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Syncing AIPowered CampusConnector...</span>
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  // Determine active view panel
  const renderView = () => {
    switch (tab) {
      case 'dashboard':
        if (user.role === 'student') return <StudentDashboard setTab={setTab} />;
        if (user.role === 'faculty') return <FacultyDashboard setTab={setTab} />;
        if (user.role === 'placement') return <PlacementDashboard setTab={setTab} />;
        return <AdminDashboard setTab={setTab} />;
      case 'chat':
        return <ChatPage />;
      case 'deptchat':
        return <DeptChatPage />;
      case 'forum':
        return <ForumPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        // Academic modules
        return <AcademicModules currentTab={tab} />;
    }
  };

  return (
    <SocketProvider>
      <Layout currentTab={tab} setTab={setTab}>
        {renderView()}
        <AICopilotDrawer />
      </Layout>
    </SocketProvider>
  );
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
