import React, { useState } from 'react';

function Login({ onLogin, onSwitchToRegister, onForgotPassword }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    const hardcodedAdmin = {
      email: 'admin.admin@guc.edu.eg',
      password: 'admin1234',
      role: 'Administrator'
    };

    const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const allUsers = [...existingUsers, hardcodedAdmin];
    const userAccount = allUsers.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!userAccount) {
      setError('No account found with that email.');
      return;
    }

    if (userAccount.password !== password) {
      setError('Incorrect password');
      return;
    }

    // Block Employers who haven't been approved yet
    if (userAccount.role === 'Employer' && userAccount.applicationStatus !== 'Approved') {
      setError('Access Denied: Your account is pending Admin approval.');
      return;
    }

    const isActive = userAccount.isActive !== false;
    if (!isActive) {
      setError('Your account has been deactivated. Please contact an administrator.');
      return;
    }

    setSuccessMessage('Login successful! Redirecting...');
    setTimeout(() => {
      onLogin(userAccount.email, userAccount.role);
    }, 1500);
  };

  const inputStyle = {
    width: '100%',
    padding: '11px 15px',
    borderRadius: '22px',
    backgroundColor: '#1C1C1C',
    border: '1px solid #303030',
    color: '#F9F6EE',
    fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    fontSize: '0.88rem',
    outline: 'none',
    boxSizing: 'border-box',
  };

  const labelStyle = {
    display: 'block',
    marginBottom: '5px',
    fontSize: '0.72rem',
    fontWeight: 700,
    color: '#888070',
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
  };

  const L = {
    bg: '#F7F4ED', card: '#FFFFFF', card3: '#EFF0E8',
    border: '#DEDAD0', gold: '#A67C1E',
    white: '#1A1714', muted: '#6E6659', muted2: '#ABA498',
    green: '#1A6B3C', red: '#B91C1C',
  };

  return (
    <div style={{ minHeight: '100vh', width: '100vw', position: 'relative', left: '50%', transform: 'translateX(-50%)', backgroundColor: L.bg, display: 'flex', justifyContent: 'center', alignItems: 'center', fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif", padding: '24px', boxSizing: 'border-box' }}><div style={{ width: '100%', maxWidth: '460px' }}>

       {/* Title block */}
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div style={{ width: '44px', height: '2px', backgroundColor: L.gold, margin: '0 auto 16px' }} />
          <h2 style={{ fontFamily: "'Lora', Georgia, serif", fontWeight: 600, fontSize: '1.75rem', color: L.white, margin: '0 0 6px' }}>Welcome back</h2>
          <p style={{ color: L.muted, margin: 0, fontSize: '0.9rem' }}>Sign in to the GUC Portfolio Platform</p>
        </div>

        {/* Card */}
        <div style={{ backgroundColor: L.card, border: `1px solid ${L.border}`, borderTop: `3px solid ${L.gold}`, borderRadius: '28px', padding: '32px', boxShadow: '0 8px 32px rgba(0,0,0,0.08)' }}>

          {/* Alerts */}
          {successMessage && (
            <div style={{ padding: '11px 16px', borderRadius: '22px', fontSize: '0.85rem', fontWeight: 500, marginBottom: '14px', backgroundColor: 'rgba(26,107,60,0.08)', border: '1px solid rgba(26,107,60,0.25)', color: L.green }}>
              {successMessage}
            </div>
          )}
          {error && (
            <div style={{ padding: '11px 16px', borderRadius: '22px', fontSize: '0.85rem', fontWeight: 500, marginBottom: '14px', backgroundColor: 'rgba(185,28,28,0.08)', border: '1px solid rgba(185,28,28,0.25)', color: L.red }}>
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>

            {/* Email */}
            <div>
              <label style={{ ...labelStyle, color: L.muted }}>Email Address</label>
              <input
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{ ...inputStyle, backgroundColor: L.card3, border: `1px solid ${L.border}`, color: L.white }}
              />
            </div>

            {/* Password */}
            <div>
              <label style={{ ...labelStyle, color: L.muted }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  style={{ ...inputStyle, backgroundColor: L.card3, border: `1px solid ${L.border}`, color: L.white, paddingRight: '46px' }}
                />
                <span onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '13px', top: '50%', transform: 'translateY(-50%)', cursor: 'pointer', color: L.muted }}>{showPassword ? (
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"></path>
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"></path>
                      <line x1="1" y1="1" x2="23" y2="23"></line>
                    </svg>
                  ) : (
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                      <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                  )}
                </span>
              </div>
            </div>

           {/* Forgot password */}
            <div style={{ textAlign: 'right', marginTop: '-4px' }}>
              <span onClick={onForgotPassword} style={{ fontSize: '0.8rem', color: L.gold, cursor: 'pointer' }}>Forgot password?</span>
            </div>

            {/* Submit */}
            <button
              type="submit"
              style={{ width: '100%', padding: '11px 26px', borderRadius: '22px', backgroundColor: L.gold, color: '#FFFFFF', border: 'none', fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif", fontSize: '0.88rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.25s ease' }}
            >
              Sign In
            </button>
          </form>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: L.muted2, fontSize: '0.8rem', margin: '18px 0' }}>
            <div style={{ flex: 1, height: '1px', backgroundColor: L.border }} />
            or
            <div style={{ flex: 1, height: '1px', backgroundColor: L.border }} />
          </div>

          {/* Register link */}
          <div style={{ textAlign: 'center', fontSize: '0.85rem', color: L.muted }}>
            Don't have an account?{' '}
            <span onClick={onSwitchToRegister} style={{ color: L.gold, cursor: 'pointer', fontWeight: 600 }}>Register here</span>
          </div>
        </div>

        {/* Demo credentials */}
        <div style={{ marginTop: '16px', padding: '14px', border: `1px dashed ${L.border}`, borderRadius: '22px', fontSize: '0.75rem', color: L.muted }}>
          <div style={{ fontWeight: 700, color: L.gold, marginBottom: '6px' }}>Demo Credentials</div>
          Admin:{' '}
          <code style={{ color: L.white, backgroundColor: L.card3, padding: '2px 6px', borderRadius: '4px' }}>admin.admin@guc.edu.eg</code>
          {' '}/ {' '}
          <code style={{ color: L.white, backgroundColor: L.card3, padding: '2px 6px', borderRadius: '4px' }}>admin1234</code>
        </div>

      </div>
    </div>
  );
}

export default Login;