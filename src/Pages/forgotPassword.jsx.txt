import React, { useState } from 'react';

function ForgotPassword({ onBackToLogin }) {
    const [step, setStep] = useState(1);
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const generatedOTP = "123456";

    const handleSendOTP = (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");
        const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const user = existingUsers.find(u => u.email.toLowerCase() === email.toLowerCase());

        if (!user) {
            setError("No account found with this email.");
        } else {
            setStep(2);
            setSuccess("OTP sent to: " + email);
            console.log(`OTP for ${email}: ${generatedOTP}`);
        }
    };

    const handleVerifyOTP = (e) => {
        e.preventDefault();
        if (otp === generatedOTP) {
            setError("");
            setSuccess("");
            setStep(3);
        } else {
            setError("Invalid OTP. Try again.");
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
            u.email.toLowerCase() === email.toLowerCase() ? { ...u, password: newPassword } : u
        );

        localStorage.setItem('guc_users', JSON.stringify(updatedUsers));
        setSuccess("Password updated successfully! Redirecting...");
        setTimeout(() => onBackToLogin(), 2000);
    };

    // Using the unified indigo accent color
    const accentColor = '#6366F1';

    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '70vh',
            width: '100%',
            fontFamily: "'Space Grotesk', sans-serif"
        }}>

            <div style={{
                backgroundColor: '#ffffff', // Swapped to White
                borderRadius: '24px',
                padding: '50px',
                width: '100%',
                maxWidth: '450px',
                boxShadow: '0 4px 24px rgba(0,0,0,0.06)', // Soft Light Shadow
                border: '1px solid #eaeaea', // Subtle border
                textAlign: 'center',
                boxSizing: 'border-box'
            }}>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                    <h1 style={{ margin: '0', fontSize: '2.2em', fontWeight: 'bold', color: '#111' }}>
                        {step === 1 ? 'Forgot Password' : step === 2 ? 'Check Email' : 'Reset Password'}
                    </h1>

                    <p style={{ margin: '0', color: '#666', lineHeight: '1.5' }}>
                        {step === 1 ? "Enter your E-mail address, and we will give you reset instructions." :
                            step === 2 ? "We've sent a 6-digit verification code to your inbox." :
                                "Create your new password."}
                    </p>

                    <form style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '10px' }}>

                        {step === 1 && (
                            <div style={{ position: 'relative', width: '100%' }}>
                                <svg style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#888' }} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                                <input
                                    type="email"
                                    placeholder="Enter E-mail Address"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    style={{
                                        width: '100%',
                                        padding: '14px 14px 14px 40px',
                                        borderRadius: '10px',
                                        border: '1px solid #ddd',
                                        backgroundColor: '#f9fafb',
                                        color: '#333',
                                        fontFamily: "'Space Grotesk', sans-serif",
                                        boxSizing: 'border-box',
                                        outline: 'none'
                                    }}
                                />
                            </div>
                        )}

                        {step === 2 && (
                            <input
                                type="text"
                                placeholder="6-digit code"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                required
                                style={{ width: '100%', padding: '14px', borderRadius: '10px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', textAlign: 'center', letterSpacing: '4px', fontSize: '1.2em', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box', outline: 'none' }}
                            />
                        )}

                        {step === 3 && (
                            <input
                                type="password"
                                placeholder="New Password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                required
                                style={{ width: '100%', padding: '14px', borderRadius: '10px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box', outline: 'none' }}
                            />
                        )}

                        <button
                            type="button"
                            onClick={step === 1 ? handleSendOTP : step === 2 ? handleVerifyOTP : handleResetPassword}
                            style={{
                                width: '100%',
                                backgroundColor: accentColor,
                                color: 'white',
                                fontWeight: 'bold',
                                padding: '14px',
                                borderRadius: '10px',
                                border: 'none',
                                cursor: 'pointer',
                                fontSize: '1em',
                                transition: '0.2s',
                                fontFamily: "'Space Grotesk', sans-serif",
                                boxSizing: 'border-box'
                            }}
                        >
                            {step === 1 ? 'Send Verification Code' : step === 2 ? 'Verify Code' : 'Update Password'}
                        </button>

                    </form>

                    {error && <p style={{ color: '#dc3545', margin: '0', fontWeight: 'bold', fontSize: '0.9em' }}>{error}</p>}
                    {success && <p style={{ color: '#28a745', margin: '0', fontWeight: 'bold', fontSize: '0.9em' }}>{success}</p>}

                    <span
                        onClick={onBackToLogin}
                        style={{ marginTop: '10px', color: '#6366F1', cursor: 'pointer', textDecoration: 'underline', fontSize: '0.9em', fontWeight: 'bold' }}
                    >
                        Back to Login
                    </span>
                </div>
            </div>
        </div>
    );
}

export default ForgotPassword;