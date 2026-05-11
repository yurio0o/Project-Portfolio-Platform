import React from 'react';

function AdminSidebar({ setCurrentView, currentView, user, lightMode = false }) {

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

  // ── badge counts ──────────────────────────────────────────────
  const pendingRequestsCount = (() => {
    const reqs = JSON.parse(localStorage.getItem('guc_course_requests')) || [];
    const lastSeen = parseInt(localStorage.getItem('guc_course_requests_last_seen') || '0');
    return reqs.filter(r => r.status === 'pending' && r.id > lastSeen).length;
  })();

  const flaggedCount = (() => {
    const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    return allUsers.reduce((s, u) => s + (u.projects || []).filter(p => p.flagged).length, 0);
  })();

  const pendingAppealsCount = (() => {
    const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    return allUsers.reduce((s, u) => s + (u.projects || []).filter(p => p.appeal?.status === 'Pending').length, 0);
  })();

  // ── sub-components ────────────────────────────────────────────
  const Badge = ({ n }) => n > 0 ? (
    <span style={{ backgroundColor: '#dc3545', color: '#fff', fontSize: '0.65em', padding: '1px 6px', borderRadius: '10px', fontWeight: 700, minWidth: '18px', textAlign: 'center', flexShrink: 0 }}>
      {n > 9 ? '9+' : n}
    </span>
  ) : null;

  // Non-collapsible section label
  const GroupHeader = ({ label, badge }) => (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '8px',
      padding: '14px 20px 4px 20px',
      color: D.muted, fontSize: '0.68em', fontWeight: 800,
      letterSpacing: '0.09em', textTransform: 'uppercase',
      fontFamily: D.fontBody, userSelect: 'none',
    }}>
      <span style={{ flex: 1 }}>{label}</span>
      <Badge n={badge} />
    </div>
  );

  // Child item inside an accordion group (indented, no icon)
  const SubItem = ({ label, view, badge }) => {
    const active = currentView === view;
    return (
      <div
        onClick={() => setCurrentView(view)}
        style={{
          display: 'flex', alignItems: 'center', gap: '10px',
          padding: '9px 20px 9px 36px',
          cursor: 'pointer',
          backgroundColor: active ? 'rgba(201,168,76,0.06)' : 'transparent',
          borderLeft: active ? `3px solid ${D.gold}` : '3px solid transparent',
          color: active ? D.gold : D.muted,
          fontWeight: active ? 600 : 400, fontSize: '0.87em', fontFamily: D.fontBody,
          transition: '0.15s',
        }}
        onMouseEnter={e => { if (!active) e.currentTarget.style.backgroundColor = D.black3; }}
        onMouseLeave={e => { if (!active) e.currentTarget.style.backgroundColor = 'transparent'; }}
      >
        <span style={{ flex: 1 }}>{label}</span>
        <Badge n={badge} />
      </div>
    );
  };

  return (
    <div 
      className="admin-sidebar-no-scroll"
      style={{
        width: '240px', backgroundColor: D.black2, borderRight: `1px solid ${D.border}`,
        display: 'flex', flexDirection: 'column',
        position: 'fixed', top: '64px', left: 0, height: 'calc(100vh - 64px)',
        boxSizing: 'border-box', zIndex: 100, overflowY: 'auto',
      }}
    >
      {/* Injecting inline styles to hide the scrollbar cleanly across all browsers */}
      <style>{`
        .admin-sidebar-no-scroll::-webkit-scrollbar {
          display: none;
        }
        .admin-sidebar-no-scroll {
          -ms-overflow-style: none;  /* IE and Edge */
          scrollbar-width: none;  /* Firefox */
        }
      `}</style>

      {/* ── Users ── */}
      <GroupHeader label="Users" />
      <SubItem view="user-list"    label="All Users"    />
      <SubItem view="create-admin" label="Create Admin" />

      {/* ── Courses ── */}
      <GroupHeader label="Courses" badge={pendingRequestsCount} />
      <SubItem view="courses"         label="Manage Courses"  />
      <SubItem view="course-requests" label="Course Requests" badge={pendingRequestsCount} />

      {/* ── Moderation ── */}
      <GroupHeader label="Moderation" badge={flaggedCount + pendingAppealsCount} />
      <SubItem view="admin-flagged-projects" label="Flagged Projects"      badge={flaggedCount}        />
      <SubItem view="admin-appeals"          label="Student Appeals"       badge={pendingAppealsCount} />
      <SubItem view="employer-applications"  label="Employer Applications"                             />

      {/* ── Browse ── */}
      <GroupHeader label="Browse" />
      <SubItem view="projects"    label="Projects"    />
      <SubItem view="portfolios"  label="Portfolios"  />
      <SubItem view="instructors" label="Instructors" />
    </div>
  );
}

export default AdminSidebar;