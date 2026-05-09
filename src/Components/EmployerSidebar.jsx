import React, { useState, useEffect } from 'react';

const getTheme = (light) => light ? {
  black2: '#FFFFFF',
  black3: '#EFF0E8',
  border: '#DEDAD0',
  gold: '#A67C1E',
  white: '#1A1714',
  muted: '#6E6659',
  fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
} : {
  black2: '#141414',
  black3: '#1C1C1C',
  border: '#303030',
  gold: '#C9A84C',
  white: '#F9F6EE',
  muted: '#888070',
  fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
};

function EmployerSidebar({ setCurrentView, currentView, handleLogout, user, lightMode = false, toggleTheme }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const D = getTheme(lightMode);

  const [unreadCount, setUnreadCount] = useState(0);
  const [messageUnreadCount, setMessageUnreadCount] = useState(0);

  useEffect(() => {
    const all = JSON.parse(localStorage.getItem('guc_notifications')) || [];
    
    // 1. Calculate Unread Messages
    const msgCount = all.filter(n => n.role === 'Employer' && n.type === 'Message' && !n.isRead).length;
    setMessageUnreadCount(msgCount);

    // 2. Calculate Unread Notifications (EXCLUDING Messages)
    const prefs = JSON.parse(localStorage.getItem('guc_notif_prefs')) || {};
    const myPrefs = prefs[user?.email] || {};
    if (myPrefs.allEnabled === false) { 
        setUnreadCount(0); 
    } else {
        const typePrefs = myPrefs.types || {};
        const notifCount = all.filter(n =>
            n.role === 'Employer' &&
            !n.isRead &&
            n.type !== 'Message' &&
            typePrefs[n.type] !== false
        ).length;
        setUnreadCount(notifCount);
    }
  }, [user, currentView]);

  const hamburgerTotal = unreadCount + messageUnreadCount;

  const navItems = [
    {
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>,
      label: 'Home', view: 'employer-home',
    },
    {
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>,
      label: 'My Profile', view: 'profile',
    },
    {
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>,
      label: 'Notifications', view: 'notifications', badge: unreadCount,
    },
    {
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>,
      label: 'Messages', view: 'messages', badge: messageUnreadCount,
    },
    {
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>,
      label: 'Saved Items', view: 'saved-items',
    },
    {
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>,
      label: 'Manage Internships', view: 'manage-internships',
    },
    {
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>,
      label: 'Browse Projects', view: 'projects',
    },
    {
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>,
      label: 'Search Instructors', view: 'instructors',
    },
    {
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>,
      label: 'Portfolios', view: 'portfolios',
    },
    {
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0 .33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>,
      label: 'Settings', view: 'settings',
    },
  ];

  // Lightbulb icon — filled/glowing when light mode is ON, dim outline when OFF
  const BulbIcon = ({ on }) => (
    <svg
      width="17" height="17" viewBox="0 0 24 24"
      fill={on ? 'currentColor' : 'none'}
      stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round"
      style={on ? { filter: 'drop-shadow(0 0 4px rgba(166,124,30,0.7))' } : {}}
    >
      <path d="M12 2a6 6 0 0 1 6 6c0 2.6-1.6 4.8-3 6V16a1 1 0 0 1-1 1H10a1 1 0 0 1-1-1v-2c-1.4-1.2-3-3.4-3-6a6 6 0 0 1 6-6z"/>
      <line x1="10" y1="20" x2="14" y2="20"/>
      <line x1="12" y1="17" x2="12" y2="20"/>
    </svg>
  );

  return (
    <>
      {/* OVERLAY */}
      {isSidebarOpen && (
        <div onClick={() => setIsSidebarOpen(false)} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 998 }} />
      )}

      {/* HAMBURGER BUTTON */}
      <div
        onClick={() => setIsSidebarOpen(true)}
        style={{ position: 'fixed', top: '16px', left: '16px', zIndex: 997, display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', backgroundColor: D.black2, padding: '8px 14px', borderRadius: '10px', boxShadow: lightMode ? '0 2px 12px rgba(0,0,0,0.1)' : '0 2px 12px rgba(0,0,0,0.4)', border: `1px solid ${D.border}`, transition: 'background-color 0.2s' }}
      >
        <div style={{ position: 'relative' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div style={{ width: '18px', height: '2px', backgroundColor: D.white, borderRadius: '2px' }} />
            <div style={{ width: '18px', height: '2px', backgroundColor: D.white, borderRadius: '2px' }} />
            <div style={{ width: '18px', height: '2px', backgroundColor: D.white, borderRadius: '2px' }} />
          </div>
          {hamburgerTotal > 0 && (
            <span style={{ position: 'absolute', top: '-6px', right: '-8px', backgroundColor: '#dc3545', color: 'white', borderRadius: '50%', width: '20px', height: '20px', fontSize: '0.7em', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                {hamburgerTotal > 9 ? '9+' : hamburgerTotal}
            </span>
          )}
        </div>
        <span style={{ fontSize: '0.85em', fontWeight: 700, color: D.white, fontFamily: D.fontBody }}>Menu</span>
      </div>

      {/* SIDEBAR DRAWER */}
      <div style={{ width: '240px', backgroundColor: D.black2, borderRight: `1px solid ${D.border}`, padding: '24px 0', display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, left: 0, height: '100vh', boxSizing: 'border-box', zIndex: 999, transform: isSidebarOpen ? 'translateX(0)' : 'translateX(-100%)', transition: 'transform 0.25s ease, background-color 0.2s', boxShadow: isSidebarOpen ? (lightMode ? '4px 0 32px rgba(0,0,0,0.12)' : '4px 0 32px rgba(0,0,0,0.5)') : 'none' }}>

        {/* Header */}
        <div style={{ padding: '0 20px 20px 20px', borderBottom: `1px solid ${D.border}`, marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: '1.1em', fontWeight: 700, color: D.white, fontFamily: D.fontBody }}>
            GUC <span style={{ fontWeight: 400, color: D.muted }}>Portfolio</span>
          </div>
          <span onClick={() => setIsSidebarOpen(false)} style={{ cursor: 'pointer', fontSize: '1.4em', color: D.muted, lineHeight: 1 }}>&times;</span>
        </div>

        {/* Nav Items */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {navItems.map((item, i) => {
            const isActive = currentView === item.view;
            return (
              <div
                key={i}
                onClick={() => { 
                  setCurrentView(item.view); 
                  setIsSidebarOpen(false); 
                  
                  // Clear message badges instantly when opened
                  if (item.view === 'messages') {
                    const all = JSON.parse(localStorage.getItem('guc_notifications')) || [];
                    const updated = all.map(n => (n.role === 'Employer' && n.type === 'Message') ? { ...n, isRead: true } : n);
                    localStorage.setItem('guc_notifications', JSON.stringify(updated));
                    setMessageUnreadCount(0);
                  }
                }}
                style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 20px', cursor: 'pointer', backgroundColor: isActive ? (lightMode ? `rgba(166,124,30,0.08)` : 'rgba(201,168,76,0.06)') : 'transparent', borderLeft: isActive ? `3px solid ${D.gold}` : '3px solid transparent', color: isActive ? D.gold : D.muted, fontWeight: isActive ? 700 : 500, fontSize: '0.9em', fontFamily: D.fontBody, transition: '0.15s' }}
                onMouseEnter={e => { if (!isActive) e.currentTarget.style.backgroundColor = D.black3; }}
                onMouseLeave={e => { if (!isActive) e.currentTarget.style.backgroundColor = 'transparent'; }}
              >
                {item.icon}
                <span style={{ flex: 1 }}>{item.label}</span>
                {item.badge > 0 && (
                  <span style={{ backgroundColor: '#dc3545', color: 'white', fontSize: '0.68em', padding: '1px 6px', borderRadius: '10px', fontWeight: 'bold', minWidth: '18px', textAlign: 'center' }}>
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom Controls */}
        <div style={{ padding: '16px 20px', borderTop: `1px solid ${D.border}`, display: 'flex', flexDirection: 'column', gap: '10px' }}>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            style={{ width: '100%', padding: '9px 14px', backgroundColor: lightMode ? D.black3 : '#1C1C1C', color: lightMode ? D.gold : D.muted, border: `1px solid ${lightMode ? D.gold : D.border}`, borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontFamily: D.fontBody, fontSize: '0.85em', display: 'flex', alignItems: 'center', gap: '9px', transition: 'all 0.2s' }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = D.gold; e.currentTarget.style.color = D.gold; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = lightMode ? D.gold : D.border; e.currentTarget.style.color = lightMode ? D.gold : D.muted; }}
          >
            <BulbIcon on={lightMode} />
            {lightMode ? 'Light Mode' : 'Light Mode'}
          </button>

          {/* Log Out */}
          <button onClick={handleLogout} style={{ width: '100%', padding: '10px', backgroundColor: 'transparent', color: '#dc3545', border: '1px solid #dc3545', borderRadius: '8px', cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.9em' }}>
            Log Out
          </button>
        </div>
      </div>
    </>
  );
}

export default EmployerSidebar;