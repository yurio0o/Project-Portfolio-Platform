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

    const newUser = { 
      email, 
      password, 
      role,
      firstName: role !== 'Employer' ? firstName : undefined,
      lastName: role !== 'Employer' ? lastName : undefined,
      companyName: role === 'Employer' ? companyName : undefined,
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
      
      {/* Reduced padding to 40px so it doesn't push outside the frame on smaller screens */}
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
            // FIXED: First Name is now first, and layout strictly stays inside the container
            <div style={{ display: 'flex', gap: '10px', width: '100%', boxSizing: 'border-box' }}>
              <input type="text" placeholder="First Name" value={firstName} onChange={(e) => setFirstName(e.target.value)} required style={{ flex: 1, minWidth: 0, padding: '12px', borderRadius: '10px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.95em', boxSizing: 'border-box' }} />
              <input type="text" placeholder="Last Name" value={lastName} onChange={(e) => setLastName(e.target.value)} required style={{ flex: 1, minWidth: 0, padding: '12px', borderRadius: '10px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.95em', boxSizing: 'border-box' }} />
            </div>
          )}

          <input type="email" placeholder={getEmailPlaceholder()} value={email} onChange={(e) => setEmail(e.target.value)} required style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.95em', boxSizing: 'border-box' }} />
          
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.95em', boxSizing: 'border-box' }} />
          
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