import React, { useState } from 'react';

function StudentSidebar({ setCurrentView, currentView, user, lightMode = false }) {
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

  const inviteUnread = (() => {
    if (!user?.email) return 0;
    const notifs = JSON.parse(localStorage.getItem('guc_notifications')) || [];
    return notifs.filter(n => n.toEmail === user.email && (!n.read && !n.isRead)).length;
  })();

  const isInviteActive = currentView === 'my-invitations';

  // Core project/navigation items only
  const navItems = [
    { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>, label: 'Home', view: 'student-home' },
    { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>, label: 'Invitations', view: 'my-invitations', badge: inviteUnread },
    { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>, label: 'My Projects', view: 'student-projects' },
    { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>, label: 'Browse Projects', view: 'projects' },
    { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle></svg>, label: 'Portfolios', view: 'portfolios' },
    { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>, label: 'Search Instructors', view: 'instructors' },
    { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>, label: 'Internships', view: 'search-internships' },
  ];

  return (
    <div style={{ width: '240px', backgroundColor: D.black2, borderRight: `1px solid ${D.border}`, padding: '24px 0', display: 'flex', flexDirection: 'column', position: 'fixed', top: '70px', left: 0, height: 'calc(100vh - 70px)', boxSizing: 'border-box', zIndex: 999 }}>
      <div style={{ padding: '0 20px 20px 20px', borderBottom: `1px solid ${D.border}`, marginBottom: '12px' }}>
        <div style={{ fontSize: '1.1em', fontWeight: 700, color: D.white, fontFamily: D.fontBody }}>GUC <span style={{ fontWeight: 400, color: D.muted }}>Portfolio</span></div>
      </div>
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {navItems.map((item, i) => {
          const isActive = item.view === 'my-invitations' ? isInviteActive : currentView === item.view;
          return (
            <div
              key={i}
              onClick={() => setCurrentView(item.view)} 
              style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 20px', cursor: 'pointer', backgroundColor: isActive ? 'rgba(201,168,76,0.06)' : 'transparent', borderLeft: isActive ? `3px solid ${D.gold}` : '3px solid transparent', color: isActive ? D.gold : D.muted, fontWeight: isActive ? 700 : 500, fontSize: '0.9em', fontFamily: D.fontBody, transition: '0.15s' }}
              onMouseEnter={e => { if (!isActive) e.currentTarget.style.backgroundColor = D.black3; }}
              onMouseLeave={e => { if (!isActive) e.currentTarget.style.backgroundColor = 'transparent'; }}
            >
              {item.icon}
              <span style={{ flex: 1 }}>{item.label}</span>
              {item.badge > 0 && (
                <span style={{ backgroundColor: '#dc3545', color: 'white', fontSize: '0.68em', padding: '1px 6px', borderRadius: '10px', fontWeight: 'bold' }}>
                  {item.badge > 9 ? '9+' : item.badge}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default StudentSidebar;