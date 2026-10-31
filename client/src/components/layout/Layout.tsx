import React from 'react';
import Sidebar from './Sidebar';
import RightSidebar from './RightSidebar';

interface LayoutProps {
  children: React.ReactNode;
  showRightSidebar?: boolean;
}

const Layout: React.FC<LayoutProps> = ({ children, showRightSidebar = true }) => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="max-w-7xl mx-auto flex">
        {/* Left Sidebar */}
        <aside className="w-16 xl:w-72 flex-shrink-0">
          <Sidebar />
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 border-x border-slate-800">
          {children}
        </main>

        {/* Right Sidebar */}
        {showRightSidebar && (
          <aside className="hidden lg:block w-80 flex-shrink-0">
            <RightSidebar />
          </aside>
        )}
      </div>
    </div>
  );
};

export default Layout;
