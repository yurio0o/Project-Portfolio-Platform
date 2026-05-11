import React, { useState } from 'react';

function CreateAdmin({ user, onBack, lightMode = false }) {
    const D = lightMode ? {
        black: '#F7F4ED', black2: '#FFFFFF', black3: '#EFF0E8',
        border: '#DEDAD0', gold: '#A67C1E',
        white: '#1A1714', muted: '#6E6659',
        green: '#1A6B3C', red: '#B91C1C',
        fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
        radius: '14px', radiusLg: '20px',
    } : {
        black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
        border: '#303030', gold: '#C9A84C',
        white: '#F9F6EE', muted: '#888070',
        green: '#4CAF76', red: '#D94F4F',
        fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
        radius: '14px', radiusLg: '20px',
    };

    const [newAdminEmail, setNewAdminEmail] = useState('');
    const [newAdminPassword, setNewAdminPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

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

    const inputStyle = {
        width: '100%', padding: '12px', borderRadius: D.radius,
        border: `1px solid ${D.border}`, backgroundColor: D.black3,
        color: D.white, fontFamily: D.fontBody, boxSizing: 'border-box',
        outline: 'none', fontSize: '0.95em'
    };

    return (
        /* Kept the original full-width centered layout for the page */
        <div style={{ padding: '40px 20px', display: 'flex', justifyContent: 'center', fontFamily: D.fontBody, backgroundColor: D.black, minHeight: '100vh' }}>
            
    
            <div style={{ width: '100%', maxWidth: '1000px' }}>

                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '30px' }}>
                    <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', color: D.muted, fontFamily: D.fontBody, fontSize: '0.95em', fontWeight: 'bold' }}>
                        ← Back
                    </button>
                    <h2 style={{ margin: 0, color: D.white }}>Create Admin Account</h2>
                </div>

                {/* Form */}
                <div style={{ backgroundColor: D.black2, borderRadius: D.radiusLg, border: `1px solid ${D.border}`, borderTop: `3px solid ${D.gold}`, padding: '30px', display: 'flex', flexDirection: 'column', gap: '16px' }}>

                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', color: D.muted, fontSize: '0.78em', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            Email
                        </label>
                        <input
                            type="email"
                            placeholder="newadmin@guc.edu.eg"
                            value={newAdminEmail}
                            onChange={(e) => setNewAdminEmail(e.target.value)}
                            style={inputStyle}
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', color: D.muted, fontSize: '0.78em', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            Password
                        </label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type={showPassword ? 'text' : 'password'}
                                placeholder="Password"
                                value={newAdminPassword}
                                onChange={(e) => setNewAdminPassword(e.target.value)}
                                style={{ ...inputStyle, paddingRight: '48px' }}
                            />
                            <span onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', cursor: 'pointer', color: D.muted }}>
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

                    {error && <p style={{ color: D.red, margin: '0', fontWeight: 700, fontSize: '0.85em' }}>{error}</p>}
                    {success && <p style={{ color: D.green, margin: '0', fontWeight: 700, fontSize: '0.85em' }}>{success}</p>}

                    {/* 🟢 CHANGED HERE: Wrapped the button in a flex container aligned to the right, and gave the button a compact fixed padding/width */}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
                        <button 
                            onClick={handleCreateAdmin} 
                            style={{ 
                                padding: '12px 32px', // Compact padding instead of 100% width
                                backgroundColor: D.gold, 
                                color: D.black, 
                                border: 'none', 
                                borderRadius: D.radius, 
                                cursor: 'pointer', 
                                fontWeight: 700, 
                                fontFamily: D.fontBody, 
                                fontSize: '0.95em' 
                            }}
                        >
                            Create Admin Account
                        </button>
                    </div>

                </div>
            </div>
        </div>
    );
}

export default CreateAdmin;