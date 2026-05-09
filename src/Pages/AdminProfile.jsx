import React from 'react';

function AdminProfile({ user, onLogout, setCurrentView, lightMode = false }) {
  const D = lightMode ? {
    black: '#F7F4ED', black2: '#FFFFFF', black3: '#EFF0E8',
    border: '#DEDAD0', gold: '#A67C1E',
    white: '#1A1714', muted: '#6E6659', muted2: '#ABA498',
    fontDisplay: "'Lora', Georgia, serif",
    fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
    radius: '14px', radiusLg: '20px',
  } : {
    black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
    border: '#303030', gold: '#C9A84C',
    white: '#F9F6EE', muted: '#888070', muted2: '#5A554A',
    fontDisplay: "'Lora', Georgia, serif",
    fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
    radius: '14px', radiusLg: '20px',
  };

  const displayEmail = user?.email || 'admin@guc.edu.eg';

  // --- HARDCODED STATISTICS DATA ---
  const stats = {
    totalUsers: 3450,
    students: 2840,
    instructors: 210,
    employers: 400,
    totalProjects: 1845,
    totalCourses: 142
  };

  // Calculate percentages for the breakdown bar
  const studentPct = (stats.students / stats.totalUsers) * 100;
  const employerPct = (stats.employers / stats.totalUsers) * 100;
  const instructorPct = (stats.instructors / stats.totalUsers) * 100;

  // Refined Professional Palette for the bar chart
  const colors = {
    students: D.gold,          // Signature Gold
    employers: '#ABA498',      // Silver / Light Muted Grey
    instructors: '#5A554A'     // Dark Muted Grey
  };

  // --- REUSABLE STAT CARD COMPONENT ---
  const StatCard = ({ icon, label, value }) => (
    <div style={{
      backgroundColor: D.black3,
      border: `1px solid ${D.border}`,
      borderRadius: D.radius,
      padding: '20px',
      display: 'flex',
      flexDirection: 'column',
      gap: '10px'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: 'rgba(201,168,76,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.gold }}>
          {icon}
        </div>
        <span style={{ color: D.muted, fontSize: '0.75em', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: D.fontBody }}>
          {label}
        </span>
      </div>
      <h3 style={{ margin: 0, color: D.white, fontSize: '1.8rem', fontWeight: 700, fontFamily: D.fontBody, letterSpacing: '-0.02em' }}>
        {value.toLocaleString()}
      </h3>
    </div>
  );

  return (
    <div style={{ padding: '40px 20px', display: 'flex', justifyContent: 'center', fontFamily: D.fontBody, backgroundColor: D.black, minHeight: '100vh' }}>
      <div style={{ backgroundColor: D.black2, borderRadius: '24px', padding: '32px', width: '100%', maxWidth: '900px', boxShadow: '0 8px 32px rgba(0,0,0,0.3)', border: `1px solid ${D.border}`, borderTop: `3px solid ${D.gold}`, textAlign: 'left', boxSizing: 'border-box' }}>

        {/* --- HEADER --- */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px', borderBottom: `1px solid ${D.border}`, paddingBottom: '24px' }}>
          <div style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: 'rgba(201,168,76,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.gold, border: `1px solid rgba(201,168,76,0.2)` }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          </div>
          <div>
            <h2 style={{ margin: '0 0 4px 0', color: D.white, fontFamily: D.fontDisplay, fontSize: '1.5rem', fontWeight: 600 }}>Admin Dashboard</h2>
            <p style={{ margin: '0', color: D.muted, fontSize: '0.85em' }}>{displayEmail}</p>
          </div>
        </div>

        {/* --- STATISTICS SECTION --- */}
        <h4 style={{ margin: '0 0 16px 0', color: D.white, fontSize: '1.05em', fontWeight: 600 }}>Platform Overview</h4>
        
        {/* Top Metric Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '24px' }}>
          <StatCard 
            icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>}
            label="Total Users"
            value={stats.totalUsers}
          />
          <StatCard 
            icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>}
            label="Total Projects"
            value={stats.totalProjects}
          />
          <StatCard 
            icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>}
            label="Total Courses"
            value={stats.totalCourses}
          />
        </div>

        {/* User Role Breakdown */}
        <div style={{ backgroundColor: D.black3, border: `1px solid ${D.border}`, borderRadius: D.radius, padding: '24px' }}>
          <h4 style={{ margin: '0 0 16px 0', color: D.white, fontSize: '0.95em', fontWeight: 600 }}>User Demographics</h4>
          
          {/* Visual Bar */}
          <div style={{ display: 'flex', width: '100%', height: '8px', borderRadius: '4px', overflow: 'hidden', marginBottom: '20px' }}>
            <div style={{ width: `${studentPct}%`, backgroundColor: colors.students }} title="Students" />
            <div style={{ width: `${employerPct}%`, backgroundColor: colors.employers }} title="Employers" />
            <div style={{ width: `${instructorPct}%`, backgroundColor: colors.instructors }} title="Course Instructors" />
          </div>

          {/* Legend & Details */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '3px', backgroundColor: colors.students }} />
              <div>
                <p style={{ margin: '0 0 2px 0', color: D.muted, fontSize: '0.75em', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.04em' }}>Students</p>
                <p style={{ margin: 0, color: D.white, fontSize: '1.1em', fontWeight: 700 }}>{stats.students.toLocaleString()} <span style={{ fontSize: '0.75em', color: D.muted, fontWeight: 500 }}>({studentPct.toFixed(1)}%)</span></p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '3px', backgroundColor: colors.employers }} />
              <div>
                <p style={{ margin: '0 0 2px 0', color: D.muted, fontSize: '0.75em', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.04em' }}>Employers</p>
                <p style={{ margin: 0, color: D.white, fontSize: '1.1em', fontWeight: 700 }}>{stats.employers.toLocaleString()} <span style={{ fontSize: '0.75em', color: D.muted, fontWeight: 500 }}>({employerPct.toFixed(1)}%)</span></p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '3px', backgroundColor: colors.instructors }} />
              <div>
                <p style={{ margin: '0 0 2px 0', color: D.muted, fontSize: '0.75em', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.04em' }}>Course Instructors</p>
                <p style={{ margin: 0, color: D.white, fontSize: '1.1em', fontWeight: 700 }}>{stats.instructors.toLocaleString()} <span style={{ fontSize: '0.75em', color: D.muted, fontWeight: 500 }}>({instructorPct.toFixed(1)}%)</span></p>
              </div>
            </div>

          </div>
        </div>

        {/* --- LOGOUT --- */}
        <div style={{ marginTop: '32px', paddingTop: '24px', borderTop: `1px solid ${D.border}` }}>
          <button onClick={onLogout} style={{ width: '100%', padding: '10px', backgroundColor: 'transparent', color: '#D94F4F', border: `1px solid rgba(217, 79, 79, 0.2)`, borderRadius: '8px', cursor: 'pointer', fontWeight: 700, fontSize: '0.9em', fontFamily: D.fontBody, transition: '0.2s' }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(217, 79, 79, 0.05)'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            Log Out
          </button>
        </div>
      </div>
    </div>
  );
}

export default AdminProfile;