import React from 'react';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';

interface LayoutProps {
  currentTab: string;
  setTab: (tab: string) => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ currentTab, setTab, children }) => {
  return (
    <div className="min-h-screen bg-lightBg dark:bg-darkBg text-slate-800 dark:text-slate-100 cc-grid-bg transition-colors duration-300">
      {/* Dynamic Sidebar */}
      <Sidebar currentTab={currentTab} setTab={setTab} />

      {/* Main Panel */}
      <div className="pl-64 flex flex-col min-h-screen">
        {/* Dynamic Header */}
        <Navbar currentTab={currentTab} />

        {/* Content body container */}
        <main className="pt-20 p-6 flex-1 overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
};
