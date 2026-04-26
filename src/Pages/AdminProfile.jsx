import React, { useState } from 'react';

function AdminProfile({ user, onLogout }) {
  const [isCreateAdminOpen, setIsCreateAdminOpen] = useState(false);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
const [showPassword, setShowPassword] = useState(false);

  const accentColor = '#6366F1';

  const handleCreateAdmin = () => {
    setError('');
    setSuccess('');

    if (!newAdminEmail || !newAdminPassword) {
      setError('Please fill in all fields.');
      return;
    }

    if (!newAdminEmail.toLowerCase().endsWith('@guc.edu.eg')) {
      setError('Admin email must end with @guc.edu.eg');
      return;
    }

    const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const alreadyExists = existingUsers.some(u => u.email.toLowerCase() === newAdminEmail.toLowerCase());

    if (alreadyExists) {
      setError('An account with this email already exists.');
      return;
    }

    const newAdmin = {
      email: newAdminEmail,
      password: newAdminPassword,
      role: 'Administrator'
    };

    existingUsers.push(newAdmin);
    localStorage.setItem('guc_users', JSON.stringify(existingUsers));

    setSuccess(`Admin account created for ${newAdminEmail}`);
    setNewAdminEmail('');
    setNewAdminPassword('');
  };

  const closeModal = () => {
    setIsCreateAdminOpen(false);
    setError('');
    setSuccess('');
    setNewAdminEmail('');
    setNewAdminPassword('');
  };

  const displayEmail = user?.email || 'admin@guc.edu.eg';

  return (
    <div style={{ padding: '40px 20px', display: 'flex', justifyContent: 'center', fontFamily: "'Space Grotesk', sans-serif" }}>
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '24px',
        padding: '40px',
        width: '100%',
        maxWidth: '600px',
        boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
        border: '1px solid #eaeaea',
        borderTop: `6px solid ${accentColor}`,
        textAlign: 'left',
        boxSizing: 'border-box'
      }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '30px', borderBottom: '1px solid #eaeaea', paddingBottom: '20px' }}>
          <div style={{ width: '70px', height: '70px', borderRadius: '50%', backgroundColor: 'rgba(99, 102, 241, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: accentColor }}>
            <svg width="35" height="35" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          </div>
          <div>
            <h2 style={{ margin: '0 0 5px 0', color: '#111' }}>Admin Dashboard</h2>
            <p style={{ margin: '0', color: '#666', fontSize: '0.9em' }}>{displayEmail}</p>
          </div>
        </div>

        {/* Action Cards */}
        <h4 style={{ margin: '0 0 16px 0', color: '#333', fontSize: '0.95em', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Quick Actions</h4>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          
          <div onClick={() => setIsCreateAdminOpen(true)} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', borderRadius: '12px', border: '1px solid #eaeaea', backgroundColor: '#f9fafb', cursor: 'pointer', transition: '0.2s' }}
            onMouseEnter={e => e.currentTarget.style.borderColor = accentColor}
            onMouseLeave={e => e.currentTarget.style.borderColor = '#eaeaea'}
          >
            <div style={{ width: '42px', height: '42px', borderRadius: '10px', backgroundColor: 'rgba(99, 102, 241, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: accentColor, flexShrink: 0 }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="8.5" cy="7" r="4"></circle>
                <line x1="20" y1="8" x2="20" y2="14"></line>
                <line x1="23" y1="11" x2="17" y2="11"></line>
              </svg>
            </div>
            <div>
              <p style={{ margin: '0 0 3px 0', fontWeight: 'bold', color: '#111', fontSize: '0.95em' }}>Create Admin Account</p>
              <p style={{ margin: '0', color: '#666', fontSize: '0.82em' }}>Add a new administrator to the platform</p>
            </div>
          </div>

        </div>

        <div style={{ marginTop: '40px', paddingTop: '20px', borderTop: '1px solid #eaeaea' }}>
          <button onClick={onLogout} style={{ width: '100%', padding: '12px', backgroundColor: 'transparent', color: '#dc3545', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '1em', fontFamily: "'Space Grotesk', sans-serif" }}>
            Log Out
          </button>
        </div>

      </div>

      {/* Create Admin Modal */}
      {isCreateAdminOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: '#ffffff', padding: '30px', borderRadius: '16px', width: '90%', maxWidth: '420px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', boxSizing: 'border-box' }}>
            
            <h3 style={{ marginTop: 0, marginBottom: '20px', color: '#111' }}>Create New Admin Account</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>Email</label>
                <input type="email" placeholder="newadmin@guc.edu.eg" value={newAdminEmail} onChange={(e) => setNewAdminEmail(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box' }} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>Password</label>
                <div style={{ position: 'relative' }}>
  <input type={showPassword ? 'text' : 'password'} placeholder="Password" value={newAdminPassword} onChange={(e) => setNewAdminPassword(e.target.value)} style={{ width: '100%', padding: '12px', paddingRight: '48px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box' }} />
  <span onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', cursor: 'pointer', color: '#666' }}>
    {showPassword ? (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"></path>
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"></path>
        <line x1="1" y1="1" x2="23" y2="23"></line>
      </svg>
    ) : (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
        <circle cx="12" cy="12" r="3"></circle>
      </svg>
    )}
  </span>
</div>
              </div>

              {error && <p style={{ color: '#dc3545', margin: '0', fontWeight: 'bold', fontSize: '0.85em' }}>{error}</p>}
              {success && <p style={{ color: '#28a745', margin: '0', fontWeight: 'bold', fontSize: '0.85em' }}>{success}</p>}

              <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                <button onClick={closeModal} style={{ flex: 1, padding: '12px', backgroundColor: '#ffffff', color: '#333', border: '1px solid #ddd', borderRadius: '8px', cursor: 'pointer', fontWeight: '500', fontFamily: "'Space Grotesk', sans-serif" }}>Cancel</button>
                <button onClick={handleCreateAdmin} style={{ flex: 1, padding: '12px', backgroundColor: accentColor, color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>Create</button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default AdminProfile;