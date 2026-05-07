import React, { useState } from 'react';

function EmployerSidebar({ setCurrentView, currentView, handleLogout, user }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const D = {
    black2: '#141414', black3: '#1C1C1C',
    border: '#303030', gold: '#C9A84C',
    white: '#F9F6EE', muted: '#888070',
    fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
  };

  const navItems = [
    {
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>,
      label: 'My Profile', view: 'profile',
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
  ];

  return (
    <>
      {/* OVERLAY */}
      {isSidebarOpen && (
        <div onClick={() => setIsSidebarOpen(false)} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 998 }} />
      )}

      {/* HAMBURGER BUTTON */}
      <div onClick={() => setIsSidebarOpen(true)} style={{ position: 'fixed', top: '16px', left: '16px', zIndex: 997, display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', backgroundColor: D.black2, padding: '8px 14px', borderRadius: '10px', boxShadow: '0 2px 12px rgba(0,0,0,0.4)', border: `1px solid ${D.border}` }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <div style={{ width: '18px', height: '2px', backgroundColor: D.white, borderRadius: '2px' }} />
          <div style={{ width: '18px', height: '2px', backgroundColor: D.white, borderRadius: '2px' }} />
          <div style={{ width: '18px', height: '2px', backgroundColor: D.white, borderRadius: '2px' }} />
        </div>
        <span style={{ fontSize: '0.85em', fontWeight: 700, color: D.white, fontFamily: D.fontBody }}>Menu</span>
      </div>

      {/* SIDEBAR DRAWER */}
      <div style={{ width: '240px', backgroundColor: D.black2, borderRight: `1px solid ${D.border}`, padding: '24px 0', display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, left: 0, height: '100vh', boxSizing: 'border-box', zIndex: 999, transform: isSidebarOpen ? 'translateX(0)' : 'translateX(-100%)', transition: 'transform 0.25s ease', boxShadow: isSidebarOpen ? '4px 0 32px rgba(0,0,0,0.5)' : 'none' }}>
        <div style={{ padding: '0 20px 20px 20px', borderBottom: `1px solid ${D.border}`, marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: '1.1em', fontWeight: 700, color: D.white, fontFamily: D.fontBody }}>GUC <span style={{ fontWeight: 400, color: D.muted }}>Portfolio</span></div>
          <span onClick={() => setIsSidebarOpen(false)} style={{ cursor: 'pointer', fontSize: '1.4em', color: D.muted, lineHeight: 1 }}>&times;</span>
        </div>
        <div style={{ flex: 1 }}>
          {navItems.map((item, i) => {
            const isActive = currentView === item.view;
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
              </div>
            );
          })}
        </div>
        <div style={{ padding: '16px 20px', borderTop: `1px solid ${D.border}` }}>
          <button onClick={handleLogout} style={{ width: '100%', padding: '10px', backgroundColor: 'transparent', color: '#dc3545', border: '1px solid #dc3545', borderRadius: '8px', cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.9em' }}>
            Log Out
          </button>
        </div>
      </div>
    </>
  );
}

export default EmployerSidebar;
