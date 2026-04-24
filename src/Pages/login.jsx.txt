import React, { useState } from 'react';

function Login({ onLogin, onSwitchToRegister, onForgotPassword }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Student'); 
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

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

    const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const userAccount = existingUsers.find(u => u.email.toLowerCase() === email.toLowerCase());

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

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '75vh', fontFamily: "'Space Grotesk', sans-serif" }}>
      
      <div style={{ backgroundColor: '#ffffff', padding: '50px', borderRadius: '24px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)', border: '1px solid #eaeaea', width: '100%', maxWidth: '400px', textAlign: 'center', boxSizing: 'border-box' }}>
        
        <h2 style={{ color: '#111', margin: '0 0 25px 0', fontSize: '2.2em', fontWeight: 'bold' }}>Platform Login</h2>
        
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          
          <select value={role} onChange={(e) => setRole(e.target.value)} style={{ padding: '14px', borderRadius: '10px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", fontSize: '1em', boxSizing: 'border-box', cursor: 'pointer' }}>
            <option value="Student">Student</option>
            <option value="Course Instructor">Course Instructor</option>
            <option value="Employer">Employer</option>
            <option value="Administrator">Administrator</option>
          </select>

          {/* Dynamic Placeholder Applied Here */}
          <input type="email" placeholder={getEmailPlaceholder()} value={email} onChange={(e) => setEmail(e.target.value)} required style={{ padding: '14px', borderRadius: '10px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", fontSize: '1em', boxSizing: 'border-box' }} />
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ padding: '14px', borderRadius: '10px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", fontSize: '1em', boxSizing: 'border-box' }} />
          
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