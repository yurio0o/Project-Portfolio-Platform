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
  const [showTooltip, setShowTooltip] = useState(false);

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
    black: '#F7F4ED', black2: '#FFFFFF', black3: '#EFF0E8',
    border: '#DEDAD0', gold: '#A67C1E',
    white: '#1A1714', muted: '#6E6659', muted2: '#ABA498',
    green: '#1A6B3C', red: '#B91C1C',
    fontDisplay: "'Lora', Georgia, serif",
    fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
    radius: '14px', radiusLg: '20px',
  };

  // Tightened padding from 10px to 8px to save vertical space
  const inputStyle = {
    width: '100%', padding: '8px 12px', borderRadius: D.radius,
    backgroundColor: D.black3, border: `1px solid ${D.border}`,
    color: D.white, fontFamily: D.fontBody, fontSize: '0.88rem',
    outline: 'none', boxSizing: 'border-box',
  };

  // Shaved marginBottom down to 2px
  const labelStyle = {
    display: 'block', marginBottom: '2px', fontSize: '0.7rem',
    fontWeight: 700, color: D.muted, letterSpacing: '0.05em', textTransform: 'uppercase',
  };

  const selectStyle = {
    ...inputStyle, cursor: 'pointer', appearance: 'none',
    backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23888070' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E\")",
    backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', paddingRight: '30px',
  };

  return (
    <div style={{ height: '100vh', width: '100vw', position: 'relative', left: '50%', transform: 'translateX(-50%)', backgroundColor: D.black, display: 'flex', justifyContent: 'center', alignItems: 'center', fontFamily: D.fontBody, padding: '8px', boxSizing: 'border-box', overflow: 'hidden' }}>
      <div style={{ width: '100%', maxWidth: '440px' }}>

        {/* Card - tightened top/bottom padding to 16px */}
        <div style={{ backgroundColor: D.black2, border: `1px solid ${D.border}`, borderTop: `3px solid ${D.gold}`, borderRadius: D.radiusLg, padding: '16px 22px', boxShadow: '0 8px 32px rgba(0,0,0,0.35)' }}>

          {/* Alerts */}
          {error && <div style={{ padding: '6px 12px', borderRadius: D.radius, fontSize: '0.82rem', fontWeight: 500, marginBottom: '8px', backgroundColor: 'rgba(185,28,28,0.08)', border: '1px solid rgba(185,28,28,0.2)', color: D.red }}>{error}</div>}
          {success && <div style={{ padding: '6px 12px', borderRadius: D.radius, fontSize: '0.82rem', fontWeight: 500, marginBottom: '8px', backgroundColor: 'rgba(26,107,60,0.08)', border: '1px solid rgba(26,107,60,0.2)', color: D.green }}>{success}</div>}

          {/* Reduced gap from 10px to 8px */}
          <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>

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
              <div style={{ display: 'flex', gap: '8px' }}>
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
                  style={{ ...inputStyle, paddingRight: '40px' }}
                />
                <span onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', cursor: 'pointer', color: D.muted }}>
                  {showPassword ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </span>
              </div>
            </div>

            {/* Employer doc upload layout */}
            {role === 'Employer' && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px', position: 'relative' }}>
                  <label style={{ ...labelStyle, marginBottom: 0 }}>Verification Document <span style={{ color: D.red }}>*</span></label>
                  
                  <span 
                    style={{ 
                      display: 'inline-flex', justifyContent: 'center', alignItems: 'center', 
                      width: '13px', height: '13px', borderRadius: '50%', backgroundColor: D.black3, 
                      color: D.muted, fontSize: '0.6rem', fontWeight: 'bold', cursor: 'pointer', 
                      border: `1px solid ${D.border}`
                    }}
                    onMouseEnter={() => setShowTooltip(true)}
                    onMouseLeave={() => setShowTooltip(false)}
                  >
                    ?
                  </span>

                  {showTooltip && (
                    <div style={{
                      position: 'absolute', bottom: '20px', left: '0', zIndex: 10,
                      backgroundColor: D.white, color: D.black2, padding: '6px 10px',
                      borderRadius: '6px', fontSize: '0.75rem', width: '230px',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.15)', textTransform: 'none',
                      fontWeight: 'normal', lineHeight: '1.2'
                    }}>
                      e.g. Tax certificate, valid commercial registry, or official authorization letter.
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <label style={{
                    padding: '6px 12px', borderRadius: D.radius, backgroundColor: D.black3, 
                    border: `1px solid ${D.border}`, color: D.white, fontSize: '0.8rem', 
                    fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px',
                    flexShrink: 0
                  }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                    Upload
                    <input type="file" accept=".pdf" style={{ display: 'none' }} onChange={(e) => {
                      const file = e.target.files[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onloadend = () => { setCompanyDoc(reader.result); setCompanyDocName(file.name); };
                      reader.readAsDataURL(file);
                    }} />
                  </label>

                  {companyDocName ? (
                    <div style={{ 
                      display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 8px', 
                      backgroundColor: 'rgba(26,107,60,0.06)', border: `1px solid rgba(26,107,60,0.25)`, 
                      borderRadius: '8px', flex: 1, minWidth: 0 
                    }}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={D.green} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                      </svg>
                      <span style={{ fontSize: '0.75rem', color: D.green, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {companyDocName}
                      </span>
                    </div>
                  ) : (
                    <span style={{ fontSize: '0.75rem', color: D.muted, fontStyle: 'italic', paddingLeft: '4px' }}>
                      No PDF attached
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Submit - tightened padding */}
            <button
              type="submit"
              style={{ width: '100%', padding: '8px', borderRadius: D.radius, backgroundColor: D.gold, color: D.black, border: 'none', fontFamily: D.fontBody, fontSize: '0.88rem', fontWeight: 600, cursor: 'pointer', marginTop: '2px', transition: 'all 0.25s ease' }}
            >
              Create Account
            </button>
          </form>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: D.muted2, fontSize: '0.75rem', margin: '8px 0' }}>
            <div style={{ flex: 1, height: '1px', backgroundColor: D.border }} />
            or
            <div style={{ flex: 1, height: '1px', backgroundColor: D.border }} />
          </div>

          {/* Login link */}
          <div style={{ textAlign: 'center', fontSize: '0.8rem', color: D.muted }}>
            Already have an account?{' '}
            <span onClick={onSwitchToLogin} style={{ color: D.gold, cursor: 'pointer', fontWeight: 600 }}>Login here</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;