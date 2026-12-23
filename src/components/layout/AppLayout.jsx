import React, { useState } from 'react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { Footer } from './Footer';
import { CookieBanner } from '../common/CookieBanner';
import { CookieSettingsModal } from '../common/CookieSettingsModal';

export const AppLayout = ({ children }) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const toggleSidebar = () => setSidebarCollapsed(!sidebarCollapsed);

  return (
    <div className="app-wrapper">
      <Sidebar collapsed={sidebarCollapsed} />
      <div className={`main-container ${sidebarCollapsed ? 'sidebar-collapsed' : 'sidebar-expanded'}`}>
        <Header toggleSidebar={toggleSidebar} />
        <main className="main-content">
          {children}
        </main>
        <Footer />
      </div>
      <CookieBanner />
      <CookieSettingsModal />
    </div>
  );
};
