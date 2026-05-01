
import React from 'react';

function Settings({ user }) {
  return (
    <div style={{ padding: '40px', maxWidth: '800px', margin: '0 auto', fontFamily: "'Space Grotesk', sans-serif" }}>
      <h1 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '10px' }}>Settings</h1>
      <p style={{ color: '#666', marginBottom: '40px' }}>Manage your account preferences and application setup.</p>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Profile Section */}
        <div style={{ background: 'white', padding: '24px', borderRadius: '16px', border: '1px solid #eaeaea' }}>
          <h3 style={{ margin: '0 0 16px 0' }}>Account Information</h3>
          <div style={{ display: 'grid', gap: '10px' }}>
            <p><strong>Email:</strong> {user.email}</p>
            <p><strong>Role:</strong> {user.role}</p>
            <p><strong>Username:</strong> {user.name}</p>
          </div>
        </div>

        {/* Preferences Section */}
        <div style={{ background: 'white', padding: '24px', borderRadius: '16px', border: '1px solid #eaeaea' }}>
          <h3 style={{ margin: '0 0 16px 0' }}>Preferences</h3>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span>Email Notifications</span>
            <input type="checkbox" defaultChecked />
          </div>
          <hr style={{ margin: '16px 0', border: 'none', borderTop: '1px solid #eee' }} />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span>Dark Mode</span>
            <input type="checkbox" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Settings;