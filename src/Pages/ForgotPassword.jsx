import React, { useState } from 'react';

function ForgotPassword({ onBackToLogin }) {
    const [step, setStep] = useState(1);
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleSendOTP = (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");
        
        if (!email.trim()) {
            setError("Please enter your email address.");
            return;
        }

        const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const user = existingUsers.find(u => u.email.toLowerCase() === email.trim().toLowerCase());

        if (!user) {
            setError("No account found with this email address.");
        } else {
            // Move smoothly to the OTP box step and display the confirmation banner
            setStep(2);
            setSuccess("OTP sent to: " + email.trim());
        }
    };

    const handleVerifyOTP = (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");
        
        // 🟢 CHANGED HERE: Accepts any non-empty input as a valid simulated OTP
        if (otp.trim().length > 0) {
            setStep(3);
        } else {
            setError("Please enter the verification code.");
        }
    };

    const handleResetPassword = (e) => {
        e.preventDefault();
        if (newPassword.length < 12 || !/[A-Z]/.test(newPassword) || !/[!@#$%^&*]/.test(newPassword)) {
            setError("Password must be 12+ chars, include 1 uppercase and 1 symbol.");
            return;
        }

        const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const updatedUsers = existingUsers.map(u =>
            u.email.toLowerCase() === email.trim().toLowerCase() ? { ...u, password: newPassword } : u
        );

        localStorage.setItem('guc_users', JSON.stringify(updatedUsers));
        setSuccess("Password updated successfully! Redirecting...");
        setTimeout(() => onBackToLogin(), 2000);
    };

    // ── Design tokens ──
    const D = {
        black: '#F7F4ED', black2: '#FFFFFF', black3: '#EFF0E8',
        border: '#DEDAD0', gold: '#A67C1E',
        white: '#1A1714', muted: '#6E6659', muted2: '#ABA498',
        green: '#1A6B3C', red: '#B91C1C',
        fontDisplay: "'Lora', Georgia, serif",
        fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
        radius: '22px', radiusLg: '28px',
    };

    const inputStyle = {
        width: '100%', padding: '11px 15px', borderRadius: D.radius,
        backgroundColor: D.black3, border: `1px solid ${D.border}`,
        color: D.white, fontFamily: D.fontBody, fontSize: '0.88rem',
        outline: 'none', boxSizing: 'border-box',
        boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
    };

    const labelStyle = {
        display: 'block', marginBottom: '5px', fontSize: '0.72rem',
        fontWeight: 700, color: D.muted, letterSpacing: '0.05em', textTransform: 'uppercase',
    };

    const stepTitle = step === 1 ? 'Reset Password' : step === 2 ? 'Check Your Email' : 'New Password';
    const stepSub = step === 1
        ? 'Enter your email address and we will send you a one-time code.'
        : step === 2
            ? "We've sent a verification code to your inbox."
            : 'Create your new password.';
    const btnLabel = step === 1 ? 'Send Verification Code' : step === 2 ? 'Verify Code' : 'Update Password';
    const handleStep = step === 1 ? handleSendOTP : step === 2 ? handleVerifyOTP : handleResetPassword;

    return (
        <div style={{ minHeight: '100vh', width: '100vw', position: 'relative', left: '50%', transform: 'translateX(-50%)', backgroundColor: D.black, display: 'flex', justifyContent: 'center', alignItems: 'center', fontFamily: D.fontBody, padding: '48px 24px', boxSizing: 'border-box' }}>
            <div style={{ width: '100%', maxWidth: '460px' }}>

                {/* Title block */}
                <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                    <div style={{ width: '44px', height: '2px', backgroundColor: D.gold, margin: '0 auto 16px' }} />
                    <h2 style={{ fontFamily: D.fontDisplay, fontWeight: 600, fontSize: '1.75rem', color: D.white, margin: '0 0 6px' }}>{stepTitle}</h2>
                    <p style={{ color: D.muted, margin: 0, fontSize: '0.9rem', lineHeight: 1.6 }}>{stepSub}</p>
                </div>

                {/* Card */}
                <div style={{ backgroundColor: D.black2, border: `1px solid ${D.border}`, borderTop: `3px solid ${D.gold}`, borderRadius: D.radiusLg, padding: '32px', boxShadow: '0 8px 32px rgba(0,0,0,0.35)' }}>

                    {/* Alerts */}
                    {success && (
                        <div style={{ padding: '11px 16px', borderRadius: D.radius, fontSize: '0.85rem', fontWeight: 500, marginBottom: '14px', backgroundColor: 'rgba(76,175,118,0.1)', border: '1px solid rgba(76,175,118,0.3)', color: D.green }}>
                            {/* 🟢 CHANGED HERE: Removed the hardcoded demo code hint entirely */}
                            {success}
                        </div>
                    )}
                    {error && (
                        <div style={{ padding: '11px 16px', borderRadius: D.radius, fontSize: '0.85rem', fontWeight: 500, marginBottom: '14px', backgroundColor: 'rgba(217,79,79,0.1)', border: '1px solid rgba(217,79,79,0.3)', color: D.red }}>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleStep} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>

                        {/* Step 1 — Email */}
                        {step === 1 && (
                            <div>
                                <label style={labelStyle}>Email Address</label>
                                <div style={{ position: 'relative' }}>
                                    <svg style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: D.muted, pointerEvents: 'none' }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>
                                    <input
                                        type="email"
                                        placeholder="you@guc.edu.eg"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        style={{ ...inputStyle, paddingLeft: '42px' }}
                                    />
                                </div>
                            </div>
                        )}

                        {/* Step 2 — OTP */}
                        {step === 2 && (
                            <div>
                                <label style={labelStyle}>One-Time Code</label>
                                <input
                                    type="text"
                                    placeholder="••••••"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value)}
                                    required
                                    maxLength={6}
                                    style={{ ...inputStyle, textAlign: 'center', letterSpacing: '0.25em', fontSize: '1.3rem' }}
                                />
                            </div>
                        )}

                        {/* Step 3 — New password */}
                        {step === 3 && (
                            <div>
                                <label style={labelStyle}>New Password</label>
                                <input
                                    type="password"
                                    placeholder="••••••••"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    required
                                    style={inputStyle}
                                />
                                <p style={{ margin: '6px 0 0', fontSize: '0.75rem', color: D.muted2 }}>12+ chars, 1 uppercase, 1 symbol required.</p>
                            </div>
                        )}

                        {/* Action button */}
                        <button
                            type="submit"
                            style={{ width: '100%', padding: '11px 26px', borderRadius: D.radius, backgroundColor: D.gold, color: D.black, border: 'none', fontFamily: D.fontBody, fontSize: '0.88rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.25s ease' }}
                        >
                            {btnLabel}
                        </button>
                    </form>

                    {/* Back to login */}
                    <div style={{ marginTop: '18px', textAlign: 'center' }}>
                        <span
                            onClick={onBackToLogin}
                            style={{ fontSize: '0.82rem', color: D.muted, cursor: 'pointer' }}
                        >
                            ← Back to Login
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ForgotPassword;