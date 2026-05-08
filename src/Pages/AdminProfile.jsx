import React, { useState } from 'react';

function AdminProfile({ user, onLogout, setCurrentView }) {
  // States for Create Admin
  
  
  
 

 

  const D = {
    black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
    border: '#303030', gold: '#C9A84C',
    white: '#F9F6EE', muted: '#888070', muted2: '#5A554A',
    green: '#4CAF76', red: '#D94F4F',
    fontDisplay: "'Lora', Georgia, serif",
    fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
    radius: '14px', radiusLg: '20px',
  };

  // --- LOGIC: CREATE ADMIN ---
  

  

  
  // --- LOGIC: MANAGE ALL USERS (Teammate's Code) ---
  

   
  const displayEmail = user?.email || 'admin@guc.edu.eg';

  
  const actionCard = (onClick, icon, title, subtitle, badge) => (
    <div
      onClick={onClick}
      style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', borderRadius: D.radius, border: `1px solid ${D.border}`, backgroundColor: D.black3, cursor: 'pointer', transition: '0.2s' }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(201,168,76,0.4)'; e.currentTarget.style.backgroundColor = 'rgba(201,168,76,0.04)'; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = D.border; e.currentTarget.style.backgroundColor = D.black3; }}
    >
      <div style={{ width: '42px', height: '42px', borderRadius: '10px', backgroundColor: 'rgba(201,168,76,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.gold, flexShrink: 0 }}>
        {icon}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <p style={{ margin: '0 0 3px 0', fontWeight: 700, color: D.white, fontSize: '0.95em', fontFamily: D.fontBody }}>{title}</p>
          {badge > 0 && (
            <span style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '12px', padding: '2px 8px', fontSize: '0.72em', fontWeight: 700 }}>
              {badge}
            </span>
          )}
        </div>
        <p style={{ margin: '0', color: D.muted, fontSize: '0.82em' }}>{subtitle}</p>
      </div>
    </div>
  );

  return (
    <div style={{ padding: '40px 20px', display: 'flex', justifyContent: 'center', fontFamily: D.fontBody, backgroundColor: D.black, minHeight: '100vh' }}>
      <div style={{ backgroundColor: D.black2, borderRadius: '28px', padding: '40px', width: '100%',  boxShadow: '0 8px 40px rgba(0,0,0,0.4)', border: `1px solid ${D.border}`, borderTop: `3px solid ${D.gold}`, textAlign: 'left', boxSizing: 'border-box' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '30px', borderBottom: `1px solid ${D.border}`, paddingBottom: '20px' }}>
          <div style={{ width: '70px', height: '70px', borderRadius: '50%', backgroundColor: 'rgba(201,168,76,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.gold, border: `2px solid rgba(201,168,76,0.25)` }}>
            <svg width="35" height="35" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          </div>
          <div>
            <h2 style={{ margin: '0 0 5px 0', color: D.white, fontFamily: D.fontDisplay }}>Admin Dashboard</h2>
            <p style={{ margin: '0', color: D.muted, fontSize: '0.9em' }}>{displayEmail}</p>
          </div>
        </div>

        {/* Action Cards */}
        <h4 style={{ margin: '0 0 16px 0', color: D.muted, fontSize: '0.78em', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Admin Statistics</h4>

        {(() => {
          const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
          const flaggedCount = allUsers.reduce((s, u) => s + (u.projects || []).filter(p => p.flagged).length, 0);
          const pendingAppeals = allUsers.reduce((s, u) => s + (u.projects || []).filter(p => p.appeal?.status === 'Pending').length, 0);
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
              {actionCard(
                () => setCurrentView('admin-flagged-projects'),
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path><line x1="4" y1="22" x2="4" y2="15"></line></svg>,
                'Flagged Projects',
                'Review and manage flagged student projects',
                flaggedCount
              )}
              {actionCard(
                () => setCurrentView('admin-appeals'),
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>,
                'Student Appeals',
                'Approve or reject student flag appeals',
                pendingAppeals
              )}
            </div>
          );
        })()}


       

        <div style={{ marginTop: '40px', paddingTop: '20px', borderTop: `1px solid ${D.border}` }}>
          <button onClick={onLogout} style={{ width: '100%', padding: '12px', backgroundColor: 'transparent', color: D.red, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '1em', fontFamily: D.fontBody }}>
            Log Out
          </button>
        </div>
      </div>

      {/* --- MODAL: CREATE ADMIN --- */}
     

      {/* --- MODAL: VIEW EMPLOYERS --- */}
      

      {/* --- MODAL: VIEW ALL USERS (Teammate's Code) --- */}
    

      
      {/* --- MODAL: APPROVE SUCCESS --- */}
      

      {/* --- MODAL: REJECT CONFIRMATION --- */}
      

      {/* --- MODAL: DOCUMENT VIEWER --- */}
      

    </div>
  );
}

export default AdminProfile;
