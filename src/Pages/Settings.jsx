
import React from 'react';

function Settings({ user }) {
  const D = {
    black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
    border: '#303030', gold: '#C9A84C',
    white: '#F9F6EE', muted: '#888070',
    fontDisplay: "'Lora', Georgia, serif",
    fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
    radius: '16px', radiusLg: '24px',
  };

  return (
    <div style={{ padding: '60px 20px', maxWidth: '800px', margin: '0 auto', fontFamily: D.fontBody }}>
      <div style={{ width: '44px', height: '2px', backgroundColor: D.gold, marginBottom: '16px' }} />
      <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '8px', color: D.white, fontFamily: D.fontDisplay, letterSpacing: '-1px' }}>Settings</h1>
      <p style={{ color: D.muted, marginBottom: '40px', fontSize: '0.92rem' }}>Manage your account preferences and application setup.</p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Account Information */}
        <div style={{ background: D.black2, padding: '24px', borderRadius: D.radiusLg, border: `1px solid ${D.border}`, borderTop: `3px solid ${D.gold}` }}>
          <h3 style={{ margin: '0 0 16px 0', color: D.white, fontFamily: D.fontBody, fontWeight: 700 }}>Account Information</h3>
          <div style={{ display: 'grid', gap: '12px' }}>
            <p style={{ margin: 0, color: D.muted, fontSize: '0.92rem' }}>
              <strong style={{ color: D.white, fontWeight: 600 }}>Email:</strong>&nbsp; {user.email}
            </p>
            <p style={{ margin: 0, color: D.muted, fontSize: '0.92rem' }}>
              <strong style={{ color: D.white, fontWeight: 600 }}>Role:</strong>&nbsp; {user.role}
            </p>
            <p style={{ margin: 0, color: D.muted, fontSize: '0.92rem' }}>
              <strong style={{ color: D.white, fontWeight: 600 }}>Username:</strong>&nbsp; {user.name}
            </p>
          </div>
        </div>

        {/* Preferences */}
        <div style={{ background: D.black2, padding: '24px', borderRadius: D.radiusLg, border: `1px solid ${D.border}` }}>
          <h3 style={{ margin: '0 0 16px 0', color: D.white, fontFamily: D.fontBody, fontWeight: 700 }}>Preferences</h3>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ color: D.muted, fontSize: '0.92rem' }}>Email Notifications</span>
            <input type="checkbox" defaultChecked />
          </div>
          <hr style={{ margin: '16px 0', border: 'none', borderTop: `1px solid ${D.border}` }} />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ color: D.muted, fontSize: '0.92rem' }}>Dark Mode</span>
            <input type="checkbox" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Settings;
