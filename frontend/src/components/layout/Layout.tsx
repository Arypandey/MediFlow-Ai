import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';

export const Layout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className="min-h-screen bg-background">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <div className="lg:pl-64 lg:pl-[16rem] min-h-screen pt-16 relative">
        <Navbar collapsed={collapsed} setCollapsed={setCollapsed} />
        <main className="p-4 lg:p-6"><Outlet /></main>
      </div>
    </div>
  );
};

export default Layout;
