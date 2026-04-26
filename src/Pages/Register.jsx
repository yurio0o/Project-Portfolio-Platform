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
      taxId: role === 'Employer' ? companyDocName : undefined, // Added this so it matches your EmployerProfile code seamlessly!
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

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '75vh', fontFamily: "'Space Grotesk', sans-serif" }}>
      <div style={{ backgroundColor: '#ffffff', padding: '40px', borderRadius: '24px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)', border: '1px solid #eaeaea', width: '100%', maxWidth: '420px', textAlign: 'center', boxSizing: 'border-box' }}>
        
        <h2 style={{ color: '#111', margin: '0 0 8px 0', fontSize: '2em', fontWeight: 'bold' }}>Create Account</h2>
        <p style={{ margin: '0 0 20px 0', color: '#666', fontSize: '0.95em' }}>Join the GUC Portfolio Platform</p>
        
        <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          
          <select value={role} onChange={(e) => setRole(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.95em', boxSizing: 'border-box', cursor: 'pointer' }}>
            <option value="Student">Student</option>
            <option value="Course Instructor">Course Instructor</option>
            <option value="Employer">Employer</option>
          </select>

          {role === 'Employer' ? (
            <input type="text" placeholder="Company Name" value={companyName} onChange={(e) => setCompanyName(e.target.value)} required style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.95em', boxSizing: 'border-box' }} />
          ) : (
            <div style={{ display: 'flex', gap: '10px', width: '100%', boxSizing: 'border-box' }}>
              <input type="text" placeholder="First Name" value={firstName} onChange={(e) => setFirstName(e.target.value)} required style={{ flex: 1, minWidth: 0, padding: '12px', borderRadius: '10px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.95em', boxSizing: 'border-box' }} />
              <input type="text" placeholder="Last Name" value={lastName} onChange={(e) => setLastName(e.target.value)} required style={{ flex: 1, minWidth: 0, padding: '12px', borderRadius: '10px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.95em', boxSizing: 'border-box' }} />
            </div>
          )}

          <input type="email" placeholder={getEmailPlaceholder()} value={email} onChange={(e) => setEmail(e.target.value)} required style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.95em', boxSizing: 'border-box' }} />
          
          <div style={{ position: 'relative' }}>
  <input type={showPassword ? 'text' : 'password'} placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ width: '100%', padding: '12px', paddingRight: '48px', borderRadius: '10px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.95em', boxSizing: 'border-box' }} />
  <span onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', cursor: 'pointer', color: '#666' }}>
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

          {role === 'Employer' && (
            <div style={{ width: '100%', boxSizing: 'border-box' }}>
              <label style={{ display: 'block', marginBottom: '6px', color: '#333', fontSize: '0.85em', fontWeight: 'bold', textAlign: 'left' }}>
                Verification Document <span style={{ color: '#dc3545' }}>*</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px', borderRadius: '10px', border: `1px solid ${companyDoc ? '#28a745' : '#ddd'}`, backgroundColor: '#f9fafb', cursor: 'pointer', boxSizing: 'border-box' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={companyDoc ? '#28a745' : '#666'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                  <polyline points="14 2 14 8 20 8"></polyline>
                </svg>
                <span style={{ fontSize: '0.9em', color: companyDoc ? '#28a745' : '#666', fontWeight: companyDoc ? 'bold' : 'normal' }}>
                  {companyDocName || 'Upload PDF (Tax certificate, Company registration...)'}
                </span>
                <input type="file" accept=".pdf" style={{ display: 'none' }} onChange={(e) => {
                  const file = e.target.files[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onloadend = () => {
                    setCompanyDoc(reader.result);
                    setCompanyDocName(file.name);
                  };
                  reader.readAsDataURL(file);
                }} />
              </label>
            </div>
          )}
          
          <button type="submit" style={{ width: '100%', padding: '12px', backgroundColor: '#6366F1', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif", fontSize: '1em', transition: '0.2s', marginTop: '4px', boxSizing: 'border-box' }}>Register</button>
          
          {error && <p style={{ color: '#dc3545', margin: '0', fontWeight: 'bold', fontSize: '0.85em' }}>{error}</p>}
          {success && <p style={{ color: '#28a745', margin: '0', fontWeight: 'bold', fontSize: '0.85em' }}>{success}</p>}
        </form>

        <p style={{ marginTop: '20px', color: '#666', fontSize: '0.9em' }}>
          Already have an account? <br/>
          <span style={{ color: '#6366F1', cursor: 'pointer', fontWeight: 'bold', textDecoration: 'underline', display: 'inline-block', marginTop: '5px' }} onClick={onSwitchToLogin}>Login here</span>
        </p>
      </div>
    </div>
  );
}

export default Register;