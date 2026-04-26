import React, { useState } from 'react';

function Login({ onLogin, onSwitchToRegister, onForgotPassword }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Student'); 
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    // 1. Strict Domain Validation
    if (role === 'Student' && !email.toLowerCase().endsWith('@student.guc.edu.eg')) {
      setError('Students must log in using a @student.guc.edu.eg email address.');
      return;
    }
    if (['Course Instructor', 'Administrator'].includes(role) && !email.toLowerCase().endsWith('@guc.edu.eg')) {
      setError(`${role}s must log in using a @guc.edu.eg email address.`);
      return;
    }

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

    if (userAccount.role !== role) {
       setError(`This email is registered as a ${userAccount.role}, not a ${role}.`);
       return;
    }

    // THE FIX: Block Employers who haven't been approved yet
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

  // Dynamic placeholder logic based on selected role
  const getEmailPlaceholder = () => {
    if (role === 'Student') return "name@student.guc.edu.eg";
    if (role === 'Employer') return "name@company.com";
    return "name@guc.edu.eg"; // For Instructor and Admin
  };

  // NEW FUNCTION: Clears inputs when switching roles
  const handleRoleChange = (e) => {
    setRole(e.target.value);
    setEmail('');
    setPassword('');
    setError('');
    setSuccessMessage('');
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '75vh', fontFamily: "'Space Grotesk', sans-serif" }}>
      
      <div style={{ backgroundColor: '#ffffff', padding: '50px', borderRadius: '24px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)', border: '1px solid #eaeaea', width: '100%', maxWidth: '400px', textAlign: 'center', boxSizing: 'border-box' }}>
        
        <h2 style={{ color: '#111', margin: '0 0 25px 0', fontSize: '2.2em', fontWeight: 'bold' }}>Platform Login</h2>
        
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          
          <select 
            value={role} 
            onChange={handleRoleChange} 
            style={{ padding: '14px', borderRadius: '10px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", fontSize: '1em', boxSizing: 'border-box', cursor: 'pointer' }}
          >
            <option value="Student">Student</option>
            <option value="Course Instructor">Course Instructor</option>
            <option value="Employer">Employer</option>
            <option value="Administrator">Administrator</option>
          </select>

          {/* Dynamic Placeholder Applied Here */}
          <input type="email" placeholder={getEmailPlaceholder()} value={email} onChange={(e) => setEmail(e.target.value)} required style={{ padding: '14px', borderRadius: '10px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", fontSize: '1em', boxSizing: 'border-box' }} />
          <div style={{ position: 'relative' }}>
            <input type={showPassword ? 'text' : 'password'} placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ width: '100%', padding: '14px', paddingRight: '48px', borderRadius: '10px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", fontSize: '1em', boxSizing: 'border-box' }} />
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
          
          <button type="submit" style={{ padding: '14px', backgroundColor: '#6366F1', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif", fontSize: '1.05em', transition: '0.2s', marginTop: '5px' }}>Login</button>
          
          {successMessage && <p style={{ color: '#28a745', margin: '0', fontWeight: 'bold' }}>{successMessage}</p>}
          {error && <p style={{ color: '#dc3545', margin: '0', fontWeight: 'bold', fontSize: '0.9em' }}>{error}</p>}
        </form>

        <p style={{ marginTop: '20px', fontSize: '0.95em' }}>
          <span style={{ color: '#6366F1', cursor: 'pointer', textDecoration: 'underline' }} onClick={onForgotPassword}>Forgot password?</span>
        </p>

        <p style={{ marginTop: '25px', color: '#666', fontSize: '0.95em' }}>
          Don't have an account? <br/>
          <span style={{ color: '#6366F1', cursor: 'pointer', fontWeight: 'bold', textDecoration: 'underline', display: 'inline-block', marginTop: '5px' }} onClick={onSwitchToRegister}>Register here</span>
        </p>
      </div>
    </div>
  );
}

export default Login;