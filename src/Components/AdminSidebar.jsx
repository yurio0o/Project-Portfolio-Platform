import React, { useState } from 'react';

function AdminSidebar({ setCurrentView, currentView, handleLogout, user, lightMode = false, toggleTheme }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const D = lightMode ? {
    black2: '#FFFFFF', black3: '#EFF0E8',
    border: '#DEDAD0', gold: '#A67C1E',
    white: '#1A1714', muted: '#6E6659',
    fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
  } : {
    black2: '#141414', black3: '#1C1C1C',
    border: '#303030', gold: '#C9A84C',
    white: '#F9F6EE', muted: '#888070',
    fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
  };

  const unreadCount = (() => {
    if (!user) return 0;
    const prefs = JSON.parse(localStorage.getItem('guc_notif_prefs')) || {};
    const myPrefs = prefs[user.email] || {};
    if (myPrefs.allEnabled === false) return 0;
    const typePrefs = myPrefs.types || {};
    const all = JSON.parse(localStorage.getItem('guc_notifications')) || [];
    return all.filter(n =>
        n.role === user.role &&
        !n.isRead &&
        typePrefs[n.type] !== false
    ).length;
})();
const pendingRequestsCount = (() => {
    const reqs = JSON.parse(localStorage.getItem('guc_course_requests')) || [];
    const lastSeen = parseInt(localStorage.getItem('guc_course_requests_last_seen') || '0');
    return reqs.filter(r => r.status === 'pending' && r.id > lastSeen).length;
})();

const flaggedCount = (() => {
    const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    return allUsers.reduce((sum, u) => sum + (u.projects || []).filter(p => p.flagged).length, 0);
})();

const pendingAppealsCount = (() => {
    const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    return allUsers.reduce((sum, u) => sum + (u.projects || []).filter(p => p.appeal?.status === 'Pending').length, 0);
})();

  const navItems = [
    {
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>,
      label: 'Dashboard', view: 'profile',
    },
    {
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>,
    label: 'Notifications', view: 'notifications', badge: unreadCount,
    },
     {
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>,
    label: 'All Users', view: 'user-list',
    },
    {
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><line x1="20" y1="8" x2="20" y2="14"></line><line x1="23" y1="11" x2="17" y2="11"></line></svg>,
    label: 'Create Admin', view: 'create-admin',
    },
    
    {
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>,
       label: 'Course Requests', view: 'course-requests', badge: pendingRequestsCount,
    },
    {
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>,
      label: 'Manage Courses', view: 'courses',
    },
    {
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>,
      label: 'Search Instructors', view: 'instructors',
    },

    {
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>,
    label: 'Employer Applications', view: 'employer-applications',
    },
   {
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>,
      label: 'Browse Projects', view: 'projects',
    },
    {
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>,
      label: 'Portfolios', view: 'portfolios',
    },
    {
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3h18v18H3z" fill="none"/><line x1="9" y1="9" x2="15" y2="15"/><line x1="15" y1="9" x2="9" y2="15"/></svg>,
      label: 'Flagged Projects', view: 'admin-flagged-projects', badge: flaggedCount,
    },
    {
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>,
      label: 'Student Appeals', view: 'admin-appeals', badge: pendingAppealsCount,
    },
    {
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0 .33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>,
    label: 'Settings', view: 'settings',
},
  ];

  return (
    <>
      {/* OVERLAY */}
      {isSidebarOpen && (
        <div onClick={() => setIsSidebarOpen(false)} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 998 }} />
      )}

      {/* HAMBURGER BUTTON */}
      <div onClick={() => setIsSidebarOpen(true)} style={{ position: 'fixed', top: '16px', left: '16px', zIndex: 997, display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', backgroundColor: lightMode ? '#FFFFFF' : '#141414', padding: '8px 14px', borderRadius: '10px', boxShadow: '0 2px 12px rgba(0,0,0,0.2)', border: `1px solid ${D.border}` }}><div style={{ position: 'relative' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div style={{ width: '18px', height: '2px', backgroundColor: D.white, borderRadius: '2px' }} />
            <div style={{ width: '18px', height: '2px', backgroundColor: D.white, borderRadius: '2px' }} />
            <div style={{ width: '18px', height: '2px', backgroundColor: D.white, borderRadius: '2px' }} />
          </div>
          {unreadCount > 0 && (
    <span style={{ position: 'absolute', top: '-6px', right: '-8px', backgroundColor: '#dc3545', color: 'white', borderRadius: '50%', width: '16px', height: '16px', fontSize: '0.6em', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
        {unreadCount > 9 ? '9+' : unreadCount}
    </span>
)}
        </div>
        <span style={{ fontSize: '0.85em', fontWeight: 700, color: D.white, fontFamily: D.fontBody }}>Menu</span>
      </div>

      {/* SIDEBAR DRAWER */}
      <div style={{ width: '240px', backgroundColor: D.black2, borderRight: `1px solid ${D.border}`, padding: '24px 0', display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, left: 0, height: '100vh', boxSizing: 'border-box', zIndex: 999, transform: isSidebarOpen ? 'translateX(0)' : 'translateX(-100%)', transition: 'transform 0.25s ease', boxShadow: isSidebarOpen ? '4px 0 32px rgba(0,0,0,0.5)' : 'none' }}>
        <div style={{ padding: '0 20px 20px 20px', borderBottom: `1px solid ${D.border}`, marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: '1.1em', fontWeight: 700, color: D.white, fontFamily: D.fontBody }}>GUC <span style={{ fontWeight: 400, color: D.muted }}>Portfolio</span></div>
          <span onClick={() => setIsSidebarOpen(false)} style={{ cursor: 'pointer', fontSize: '1.4em', color: D.muted, lineHeight: 1 }}>&times;</span>
        </div>
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {navItems.map((item, i) => {
            const isActive = currentView === item.view && item.label !== 'Course Requests';
            return (
              <div
                key={i}
                onClick={() => { setCurrentView(item.view); setIsSidebarOpen(false); }}
                style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 20px', cursor: 'pointer', backgroundColor: isActive ? 'rgba(201,168,76,0.06)' : 'transparent', borderLeft: isActive ? `3px solid ${D.gold}` : '3px solid transparent', color: isActive ? D.gold : D.muted, fontWeight: isActive ? 700 : 500, fontSize: '0.9em', fontFamily: D.fontBody, transition: '0.15s' }}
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
        <div style={{ padding: '16px 20px', borderTop: `1px solid ${D.border}`, display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button
            onClick={toggleTheme}
            style={{ width: '100%', padding: '9px', backgroundColor: 'transparent', color: D.muted, border: `1px solid ${D.border}`, borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontFamily: D.fontBody, fontSize: '0.85em', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
          >
            {lightMode ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>
            )}
            {lightMode ? 'Dark Mode' : 'Light Mode'}
          </button>
          <button onClick={handleLogout} style={{ width: '100%', padding: '10px', backgroundColor: 'transparent', color: '#dc3545', border: '1px solid #dc3545', borderRadius: '8px', cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.9em' }}>
            Log Out
          </button>
        </div>
      </div>
    </>
  );
}

export default AdminSidebar;
