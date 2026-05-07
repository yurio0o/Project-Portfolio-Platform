import React, { useState } from 'react';

function Register({ onSwitchToLogin }) {
  const [role, setRole] = useState('Student');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [companyDoc, setCompanyDoc] = useState(null);
  const [companyDocName, setCompanyDocName] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleRegister = (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (role === 'Student' && !email.toLowerCase().endsWith('@student.guc.edu.eg')) {
      setError('Students must register using a @student.guc.edu.eg email address.');
      return;
    }
    if (role === 'Course Instructor' && !email.toLowerCase().endsWith('@guc.edu.eg')) {
      setError('Course Instructors must register using a @guc.edu.eg email address.');
      return;
    }

    const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const userExists = existingUsers.some(u => u.email.toLowerCase() === email.toLowerCase());

    if (userExists) {
      setError('An account with this email already exists.');
      return;
    }

    if (role === 'Employer' && !companyDoc) {
      setError('Employers must upload a verification document (PDF).');
      return;
    }

    const newUser = {
      email,
      password,
      role,
      firstName: role !== 'Employer' ? firstName : undefined,
      lastName: role !== 'Employer' ? lastName : undefined,
      companyName: role === 'Employer' ? companyName : undefined,
      verificationDoc: role === 'Employer' ? companyDoc : undefined,
      verificationDocName: role === 'Employer' ? companyDocName : undefined,
      taxId: role === 'Employer' ? companyDocName : undefined,
      applicationStatus: role === 'Employer' ? 'Pending' : 'Approved'
    };

    existingUsers.push(newUser);
    localStorage.setItem('guc_users', JSON.stringify(existingUsers));

    setSuccess('Registration successful! Redirecting...');
    setTimeout(() => {
      onSwitchToLogin();
    }, 2000);
  };

  const getEmailPlaceholder = () => {
    if (role === 'Student') return "name@student.guc.edu.eg";
    if (role === 'Employer') return "name@company.com";
    return "name@guc.edu.eg";
  };

  // ── Design tokens ──
  const D = {
    black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
    border: '#303030', gold: '#C9A84C',
    white: '#F9F6EE', muted: '#888070', muted2: '#5A554A',
    green: '#4CAF76', red: '#D94F4F',
    fontDisplay: "'Lora', Georgia, serif",
    fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
    radius: '22px', radiusLg: '28px',
  };

  const inputStyle = {
    width: '100%', padding: '11px 15px', borderRadius: D.radius,
    backgroundColor: D.black3, border: `1px solid ${D.border}`,
    color: D.white, fontFamily: D.fontBody, fontSize: '0.88rem',
    outline: 'none', boxSizing: 'border-box',
  };

  const labelStyle = {
    display: 'block', marginBottom: '5px', fontSize: '0.72rem',
    fontWeight: 700, color: D.muted, letterSpacing: '0.05em', textTransform: 'uppercase',
  };

  const selectStyle = {
    ...inputStyle, cursor: 'pointer', appearance: 'none',
    backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23888070' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E\")",
    backgroundRepeat: 'no-repeat', backgroundPosition: 'right 13px center', paddingRight: '34px',
  };

  return (
    <div style={{ minHeight: '100vh', width: '100vw', position: 'relative', left: '50%', transform: 'translateX(-50%)', backgroundColor: D.black, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', fontFamily: D.fontBody, padding: '48px 24px', boxSizing: 'border-box' }}>
      <div style={{ width: '100%', maxWidth: '460px' }}>

        {/* Title block */}
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div style={{ width: '44px', height: '2px', backgroundColor: D.gold, margin: '0 auto 16px' }} />
          <h2 style={{ fontFamily: D.fontDisplay, fontWeight: 600, fontSize: '1.75rem', color: D.white, margin: '0 0 6px' }}>Create Account</h2>
          <p style={{ color: D.muted, margin: 0, fontSize: '0.9rem' }}>Join the GUC Portfolio Platform</p>
        </div>

        {/* Card */}
        <div style={{ backgroundColor: D.black2, border: `1px solid ${D.border}`, borderTop: `3px solid ${D.gold}`, borderRadius: D.radiusLg, padding: '32px', boxShadow: '0 8px 32px rgba(0,0,0,0.35)' }}>

          {/* Alerts */}
          {error && <div style={{ padding: '11px 16px', borderRadius: D.radius, fontSize: '0.85rem', fontWeight: 500, marginBottom: '14px', backgroundColor: 'rgba(217,79,79,0.1)', border: '1px solid rgba(217,79,79,0.3)', color: D.red }}>{error}</div>}
          {success && <div style={{ padding: '11px 16px', borderRadius: D.radius, fontSize: '0.85rem', fontWeight: 500, marginBottom: '14px', backgroundColor: 'rgba(76,175,118,0.1)', border: '1px solid rgba(76,175,118,0.3)', color: D.green }}>{success}</div>}

          <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>

            {/* Role */}
            <div>
              <label style={labelStyle}>I am a</label>
              <select value={role} onChange={(e) => setRole(e.target.value)} style={selectStyle}>
                <option value="Student">Student</option>
                <option value="Course Instructor">Course Instructor</option>
                <option value="Employer">Employer</option>
              </select>
            </div>

            {/* Name fields */}
            {role === 'Employer' ? (
              <div>
                <label style={labelStyle}>Company Name</label>
                <input type="text" placeholder="e.g. Accenture Egypt" value={companyName} onChange={(e) => setCompanyName(e.target.value)} required style={inputStyle} />
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '10px' }}>
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>First Name</label>
                  <input type="text" placeholder="Sara" value={firstName} onChange={(e) => setFirstName(e.target.value)} required style={inputStyle} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>Last Name</label>
                  <input type="text" placeholder="Hassan" value={lastName} onChange={(e) => setLastName(e.target.value)} required style={inputStyle} />
                </div>
              </div>
            )}

            {/* Email */}
            <div>
              <label style={labelStyle}>Email Address</label>
              <input type="email" placeholder={getEmailPlaceholder()} value={email} onChange={(e) => setEmail(e.target.value)} required style={inputStyle} />
            </div>

            {/* Password */}
            <div>
              <label style={labelStyle}>Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  style={{ ...inputStyle, paddingRight: '46px' }}
                />
                <span onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '13px', top: '50%', transform: 'translateY(-50%)', cursor: 'pointer', color: D.muted }}>
                  {showPassword ? (
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </span>
              </div>
            </div>

            {/* Employer doc upload */}
            {role === 'Employer' && (
              <div>
                <label style={labelStyle}>Verification Document <span style={{ color: D.red }}>*</span></label>
                <label
                  style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '11px 15px', borderRadius: D.radius, border: `1px dashed ${companyDoc ? D.green : D.border}`, backgroundColor: D.black3, cursor: 'pointer', boxSizing: 'border-box', transition: 'border-color 0.2s' }}
                  onMouseOver={e => { if (!companyDoc) e.currentTarget.style.borderColor = D.gold; }}
                  onMouseOut={e => { if (!companyDoc) e.currentTarget.style.borderColor = D.border; }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={companyDoc ? D.green : D.muted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                  <span style={{ fontSize: '0.85rem', color: companyDoc ? D.green : D.muted, fontWeight: companyDoc ? 600 : 400 }}>
                    {companyDocName || 'Upload PDF (Tax certificate, company registration...)'}
                  </span>
                  <input type="file" accept=".pdf" style={{ display: 'none' }} onChange={(e) => {
                    const file = e.target.files[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onloadend = () => { setCompanyDoc(reader.result); setCompanyDocName(file.name); };
                    reader.readAsDataURL(file);
                  }} />
                </label>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              style={{ width: '100%', padding: '11px 26px', borderRadius: D.radius, backgroundColor: D.gold, color: D.black, border: 'none', fontFamily: D.fontBody, fontSize: '0.88rem', fontWeight: 600, cursor: 'pointer', marginTop: '4px', transition: 'all 0.25s ease' }}
            >
              Create Account
            </button>
          </form>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: D.muted2, fontSize: '0.8rem', margin: '18px 0' }}>
            <div style={{ flex: 1, height: '1px', backgroundColor: D.border }} />
            or
            <div style={{ flex: 1, height: '1px', backgroundColor: D.border }} />
          </div>

          {/* Login link */}
          <div style={{ textAlign: 'center', fontSize: '0.85rem', color: D.muted }}>
            Already have an account?{' '}
            <span onClick={onSwitchToLogin} style={{ color: D.gold, cursor: 'pointer', fontWeight: 600 }}>Login here</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
