import React, { useState, useEffect } from 'react';

function AdminAppeals({ user, onBack, lightMode = false }) {
    const D = lightMode ? {
        black: '#F7F4ED', black2: '#FFFFFF', black3: '#EFF0E8',
        border: '#DEDAD0', gold: '#A67C1E',
        white: '#1A1714', muted: '#6E6659', muted2: '#ABA498',
        green: '#1A6B3C', red: '#B91C1C',
        fontDisplay: "'Lora', Georgia, serif",
        fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
        radius: '16px', radiusLg: '24px',
    } : {
        black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
        border: '#303030', gold: '#C9A84C',
        white: '#F9F6EE', muted: '#888070', muted2: '#5A554A',
        green: '#4CAF76', red: '#D94F4F',
        fontDisplay: "'Lora', Georgia, serif",
        fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
        radius: '16px', radiusLg: '24px',
    };

    const [appeals, setAppeals] = useState([]);
    const [successMsg, setSuccessMsg] = useState('');

    const loadAppeals = () => {
        const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const results = [];
        allUsers.forEach(u => {
            (u.projects || []).forEach(p => {
                if (p.appeal) {
                    results.push({
                        ...p,
                        ownerEmail: u.email,
                        ownerName: u.firstName && u.lastName ? `${u.firstName} ${u.lastName}` : u.email,
                    });
                }
            });
        });
        results.sort((a, b) => new Date(b.appeal.submittedAt) - new Date(a.appeal.submittedAt));
        setAppeals(results);
    };

    useEffect(() => { loadAppeals(); }, []);

    const showSuccess = (msg) => {
        setSuccessMsg(msg);
        setTimeout(() => setSuccessMsg(''), 3000);
    };

    const notifyStudent = (toEmail, message, type) => {
        const notifs = JSON.parse(localStorage.getItem('guc_notifications')) || [];
        notifs.push({
            id: Date.now() + Math.random(),
            role: 'Student',
            type,
            message,
            isRead: false,
            date: new Date().toLocaleDateString('en-GB'),
            toEmail,
        });
        localStorage.setItem('guc_notifications', JSON.stringify(notifs));

        const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const updatedUsers = allUsers.map(u => {
            if (u.email !== toEmail) return u;
            return {
                ...u,
                notifications: [...(u.notifications || []), {
                    id: Date.now() + Math.random(),
                    message,
                    type,
                    date: new Date().toISOString(),
                    isRead: false,
                }]
            };
        });
        localStorage.setItem('guc_users', JSON.stringify(updatedUsers));
    };

    const handleApprove = (ownerEmail, projectId, projectTitle) => {
        const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const updated = allUsers.map(u => {
            if (u.email !== ownerEmail) return u;
            return {
                ...u,
                projects: (u.projects || []).map(p =>
                    p.id !== projectId ? p : {
                        ...p,
                        flagged: false,
                        flagReason: '',
                        flaggedBy: '',
                        flaggedByName: '',
                        flaggedAt: '',
                        isDeactivated: false,
                        appeal: { ...p.appeal, status: 'Approved' },
                    }
                )
            };
        });
        localStorage.setItem('guc_users', JSON.stringify(updated));
        notifyStudent(
            ownerEmail,
            `Your appeal for project "${projectTitle}" has been approved. Your project has been reactivated.`,
            'Appeal Approved'
        );
        showSuccess('Appeal approved. Project reactivated and student notified.');
        loadAppeals();
    };

    const handleReject = (ownerEmail, projectId, projectTitle) => {
        const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const updated = allUsers.map(u => {
            if (u.email !== ownerEmail) return u;
            return {
                ...u,
                projects: (u.projects || []).map(p =>
                    p.id !== projectId ? p : {
                        ...p,
                        appeal: { ...p.appeal, status: 'Rejected' },
                    }
                )
            };
        });
        localStorage.setItem('guc_users', JSON.stringify(updated));
        notifyStudent(
            ownerEmail,
            `Your appeal for project "${projectTitle}" has been reviewed and rejected. The project will remain deactivated.`,
            'Appeal Rejected'
        );
        showSuccess('Appeal rejected. Student has been notified.');
        loadAppeals();
    };

    const formatDate = (d) => {
        if (!d) return '—';
        try { return new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }); }
        catch { return d; }
    };

    const statusColors = {
        Pending:  { bg: 'rgba(201,168,76,0.12)', color: '#C9A84C' },
        Approved: { bg: 'rgba(76,175,118,0.12)', color: '#4CAF76' },
        Rejected: { bg: 'rgba(217,79,79,0.12)',  color: '#D94F4F' },
    };

    const pendingCount = appeals.filter(a => a.appeal.status === 'Pending').length;

    return (
       <div style={{ padding: '40px 20px', display: 'flex', justifyContent: 'center', fontFamily: D.fontBody, backgroundColor: D.black, minHeight: '100vh' }}>
            <div style={{ width: '100%', maxWidth: '900px' }}>

                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '30px' }}>
                    <button
                        onClick={onBack}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: D.muted, display: 'inline-flex', alignItems: 'center', gap: '6px', fontFamily: D.fontBody, fontSize: '0.85rem', fontWeight: 500, padding: 0 }}
                        onMouseEnter={e => e.currentTarget.style.color = D.white}
                        onMouseLeave={e => e.currentTarget.style.color = D.muted}
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
                        Back
                    </button>
                    <h2 style={{ margin: 0, fontFamily: D.fontDisplay, color: D.white, fontSize: '1.6rem', fontWeight: 700 }}>
                        Student Appeals
                        {pendingCount > 0 && (
                            <span style={{ marginLeft: '12px', fontSize: '0.85rem', fontWeight: 700, backgroundColor: 'rgba(201,168,76,0.12)', color: D.gold, padding: '3px 10px', borderRadius: '10px', fontFamily: D.fontBody }}>
                                {pendingCount} pending
                            </span>
                        )}
                    </h2>
                </div>

                {successMsg && (
                    <div style={{ backgroundColor: 'rgba(76,175,118,0.1)', border: '1px solid rgba(76,175,118,0.3)', color: D.green, padding: '12px', borderRadius: D.radius, marginBottom: '20px', textAlign: 'center', fontWeight: 600, fontSize: '0.88rem' }}>
                        {successMsg}
                    </div>
                )}

                {appeals.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '60px 20px', color: D.muted2, backgroundColor: D.black2, borderRadius: D.radiusLg, border: `1px solid ${D.border}`, fontStyle: 'italic' }}>
                        <p style={{ margin: 0 }}>No appeals submitted yet.</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {appeals.map(p => {
                            const sc = statusColors[p.appeal.status] || statusColors.Pending;
                            const isPending = p.appeal.status === 'Pending';
                            return (
                                <div
                                    key={`${p.ownerEmail}-${p.id}`}
                                    style={{ backgroundColor: D.black2, border: `1px solid ${isPending ? 'rgba(201,168,76,0.25)' : D.border}`, borderRadius: D.radiusLg, padding: '24px' }}
                                >
                                    {/* Title + status badge */}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px', gap: '12px' }}>
                                        <div style={{ flex: 1 }}>
                                            <h3 style={{ margin: '0 0 6px', fontFamily: D.fontDisplay, color: D.white, fontSize: '1.05rem', fontWeight: 600 }}>{p.title}</h3>
                                            <span style={{ fontSize: '0.75rem', backgroundColor: 'rgba(201,168,76,0.12)', color: D.gold, padding: '2px 8px', borderRadius: '6px', fontWeight: 700 }}>{p.course}</span>
                                        </div>
                                        <span style={{ fontSize: '0.75rem', padding: '4px 12px', borderRadius: '8px', backgroundColor: sc.bg, color: sc.color, fontWeight: 700, flexShrink: 0 }}>
                                            {p.appeal.status}
                                        </span>
                                    </div>

                                    {/* Metadata */}
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '16px' }}>
                                        <div>
                                            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: D.muted, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Student</div>
                                            <div style={{ color: D.white, fontSize: '0.85rem', fontWeight: 600 }}>{p.ownerName}</div>
                                            <div style={{ color: D.muted2, fontSize: '0.78rem' }}>{p.ownerEmail}</div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: D.muted, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Submitted</div>
                                            <div style={{ color: D.white, fontSize: '0.85rem', fontWeight: 600 }}>{formatDate(p.appeal.submittedAt)}</div>
                                        </div>
                                    </div>

                                    {/* Flag reason */}
                                    <div style={{ backgroundColor: D.black3, borderRadius: '10px', padding: '10px 14px', border: `1px solid rgba(217,79,79,0.2)`, marginBottom: '10px' }}>
                                        <div style={{ fontSize: '0.7rem', fontWeight: 700, color: D.red, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '5px' }}>Flag Reason</div>
                                        <p style={{ margin: 0, color: D.muted2, fontSize: '0.85rem', lineHeight: 1.45 }}>{p.flagReason}</p>
                                    </div>

                                    {/* Appeal message */}
                                    <div style={{ backgroundColor: D.black3, borderRadius: '10px', padding: '10px 14px', border: `1px solid rgba(201,168,76,0.2)`, marginBottom: isPending ? '16px' : '0' }}>
                                        <div style={{ fontSize: '0.7rem', fontWeight: 700, color: D.gold, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '5px' }}>Student Appeal</div>
                                        <p style={{ margin: 0, color: D.muted, fontSize: '0.88rem', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{p.appeal.message}</p>
                                    </div>

                                    {/* Action buttons — pending only */}
                                    {isPending && (
                                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                                            <button
                                                onClick={() => handleReject(p.ownerEmail, p.id, p.title)}
                                                style={{ padding: '8px 20px', backgroundColor: 'transparent', color: D.red, border: `1px solid rgba(217,79,79,0.4)`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.85rem' }}
                                                onMouseEnter={e => { e.currentTarget.style.backgroundColor = 'rgba(217,79,79,0.08)'; }}
                                                onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                                            >
                                                Reject
                                            </button>
                                            <button
                                                onClick={() => handleApprove(p.ownerEmail, p.id, p.title)}
                                                style={{ padding: '8px 20px', backgroundColor: D.green, color: '#0C0C0C', border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.85rem' }}
                                                onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
                                                onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                                            >
                                                Approve &amp; Reactivate
                                            </button>
                                        </div>
                                    )}

                                    {!isPending && (
                                        <div style={{ marginTop: '12px', textAlign: 'right', fontSize: '0.82rem', color: D.muted2, fontStyle: 'italic' }}>
                                            Resolved · {p.appeal.status}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

export default AdminAppeals;
