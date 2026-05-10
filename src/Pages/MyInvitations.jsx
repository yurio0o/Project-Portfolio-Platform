import React, { useState, useEffect } from 'react';

function MyInvitations({ user, onBack, setCurrentView, setSelectedProject, lightMode = false }) {
    const [invitations, setInvitations] = useState([]);
    const [successMsg, setSuccessMsg]   = useState('');
    // ── Design tokens ──
    const D = lightMode ? {
        black: '#F7F4ED', black2: '#FFFFFF', black3: '#EFF0E8',
        border: '#DEDAD0', gold: '#A67C1E',
        white: '#1A1714', muted: '#6E6659', muted2: '#ABA498',
        green: '#1A6B3C', red: '#B91C1C',
        fontDisplay: "'Lora', Georgia, serif",
        fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
        radius: '22px', radiusLg: '28px',
    } : {
        black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
        border: '#303030', gold: '#C9A84C',
        white: '#F9F6EE', muted: '#888070', muted2: '#5A554A',
        green: '#4CAF76', red: '#D94F4F',
        fontDisplay: "'Lora', Georgia, serif",
        fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
        radius: '22px', radiusLg: '28px',
    };

    useEffect(() => { loadData(); }, [user]);

   const loadData = () => {
        if (!user?.email) return;
        const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];

        const mine = [];
        allUsers.forEach(owner => {
            (owner.projects || []).forEach(p => {
                (p.invitations || []).forEach(inv => {
                    if (inv.toEmail === user.email) {
                        mine.push({
                            ...inv,
                            projectId:    p.id,
                            projectTitle: p.title,
                            projectCourse: p.course,
                            ownerEmail:   owner.email,
                            ownerName:    owner.firstName && owner.lastName
                                ? `${owner.firstName} ${owner.lastName}` : owner.email,
                        });
                    }
                });
            });
        });
        setInvitations(mine);

        // Mark all invitation notifications for this user as read so the sidebar badge clears
        const notifs = JSON.parse(localStorage.getItem('guc_notifications')) || [];
        const updated = notifs.map(n =>
            n.toEmail === user.email ? { ...n, read: true, isRead: true } : n
        );
        localStorage.setItem('guc_notifications', JSON.stringify(updated));
    };

    const pushNotification = (toEmail, message, projectId) => {
        const notifs = JSON.parse(localStorage.getItem('guc_notifications')) || [];
        notifs.push({ id: Date.now() + Math.random(), toEmail, message, projectId, read: false, createdAt: new Date().toISOString() });
        localStorage.setItem('guc_notifications', JSON.stringify(notifs));
    };

    const showSuccess = (msg) => { setSuccessMsg(msg); setTimeout(() => setSuccessMsg(''), 3000); };

    const myName = () => {
        const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const u = allUsers.find(u => u.email === user?.email);
        return u?.firstName && u?.lastName ? `${u.firstName} ${u.lastName}` : user?.email;
    };

    const handleAccept = (inv) => {
        const name = myName();
        const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const updated = allUsers.map(owner => {
            if (owner.email !== inv.ownerEmail) return owner;
            return {
                ...owner,
                projects: (owner.projects || []).map(p => {
                    if (p.id !== inv.projectId) return p;
                    const updatedInvs = (p.invitations || []).map(i =>
                        i.toEmail === user.email ? { ...i, status: 'Accepted' } : i
                    );
                    const already = (p.collaborators || []).some(c => c.email === user.email);
                    const updatedCollabs = already
                        ? p.collaborators
                        : [...(p.collaborators || []), { email: user.email, name, role: inv.toRole }];
                    return { ...p, invitations: updatedInvs, collaborators: updatedCollabs };
                }),
            };
        });
        localStorage.setItem('guc_users', JSON.stringify(updated));
        pushNotification(inv.ownerEmail, `${name} accepted your invitation to "${inv.projectTitle}".`, inv.projectId);
        showSuccess(`You joined "${inv.projectTitle}".`);
        loadData();
    };

    const handleReject = (inv) => {
        const name = myName();
        const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const updated = allUsers.map(owner => {
            if (owner.email !== inv.ownerEmail) return owner;
            return {
                ...owner,
                projects: (owner.projects || []).map(p => {
                    if (p.id !== inv.projectId) return p;
                    const updatedInvs = (p.invitations || []).map(i =>
                        i.toEmail === user.email ? { ...i, status: 'Rejected' } : i
                    );
                    return { ...p, invitations: updatedInvs };
                }),
            };
        });
        localStorage.setItem('guc_users', JSON.stringify(updated));
        pushNotification(inv.ownerEmail, `${name} declined your invitation to "${inv.projectTitle}".`, inv.projectId);
        showSuccess(`Invitation to "${inv.projectTitle}" declined.`);
        loadData();
    };

   const STATUS_COLORS = {
        Pending:  { bg: 'rgba(201,168,76,0.12)',   color: D.gold },
        Accepted: { bg: 'rgba(76,175,118,0.12)',   color: D.green },
        Rejected: { bg: 'rgba(217,79,79,0.12)',    color: D.red },
    };

    return (
        <div style={{ padding: '40px 20px', maxWidth: '900px', margin: '0 auto', fontFamily: D.fontBody }}>

            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '30px' }}>
                {user?.role === 'Student' && (
                    <button
                        onClick={onBack}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: D.muted, display: 'inline-flex', alignItems: 'center', gap: '6px', fontFamily: D.fontBody, fontSize: '0.85rem', fontWeight: 500, padding: 0, transition: 'color 0.2s' }}
                        onMouseEnter={e => e.currentTarget.style.color = D.white}
                        onMouseLeave={e => e.currentTarget.style.color = D.muted}
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>
                        Back
                    </button>
                )}
                <h2 style={{ margin: 0, fontFamily: D.fontDisplay, color: D.white, fontSize: '1.6rem', fontWeight: 700 }}>My Invitations</h2>
            </div>

            {/* Success alert */}
            {successMsg && (
                <div style={{ backgroundColor: 'rgba(76,175,118,0.1)', border: '1px solid rgba(76,175,118,0.3)', color: D.green, padding: '12px', borderRadius: D.radius, marginBottom: '20px', textAlign: 'center', fontWeight: 600, fontSize: '0.88rem' }}>
                    {successMsg}
                </div>
            )}

            

            {/* Invitations */}
            <div style={{ backgroundColor: D.black2, borderRadius: D.radiusLg, padding: '20px 24px', border: `1px solid ${D.border}` }}>
                <h3 style={{ margin: '0 0 16px 0', fontFamily: D.fontDisplay, color: D.white, fontSize: '0.95rem', fontWeight: 600 }}>Project Invitations</h3>

                {invitations.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: D.muted2 }}>
                        <p style={{ margin: 0, fontStyle: 'italic' }}>No invitations received yet.</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {invitations.map(inv => {
                            const sc = STATUS_COLORS[inv.status] || STATUS_COLORS.Pending;
                            return (
                                <div
                                    key={`${inv.projectId}-${inv.id}`}
                                    onClick={() => { if (inv.status === 'Accepted' && setCurrentView && setSelectedProject) { setSelectedProject({ projectId: inv.projectId, ownerEmail: inv.ownerEmail }); setCurrentView('project-detail'); } }}
                                    style={{ padding: '16px', borderRadius: D.radius, border: `1px solid ${inv.status === 'Accepted' ? 'rgba(201,168,76,0.3)' : D.border}`, backgroundColor: D.black3, cursor: inv.status === 'Accepted' ? 'pointer' : 'default', transition: 'border-color 0.2s' }}
                                    onMouseEnter={e => { if (inv.status === 'Accepted') e.currentTarget.style.borderColor = D.gold; }}
                                    onMouseLeave={e => { if (inv.status === 'Accepted') e.currentTarget.style.borderColor = 'rgba(201,168,76,0.3)'; }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: inv.status === 'Pending' ? '12px' : '0' }}>
                                        <div>
                                            <div style={{ fontWeight: 600, color: D.white, fontSize: '0.95em' }}>{inv.projectTitle}</div>
                                            <div style={{ color: D.muted, fontSize: '0.82em', marginTop: '2px' }}>
                                                Invited by {inv.ownerName} · {inv.projectCourse}
                                            </div>
                                            <div style={{ color: D.muted, fontSize: '0.82em' }}>Role: {inv.toRole}</div>
                                        </div>
                                        <span style={{ fontSize: '0.78em', backgroundColor: sc.bg, color: sc.color, padding: '3px 10px', borderRadius: '8px', fontWeight: 700, flexShrink: 0 }}>{inv.status}</span>
                                    </div>
                                    {inv.status === 'Pending' && (
                                        <div style={{ display: 'flex', gap: '10px' }}>
                                            <button
                                                onClick={() => handleAccept(inv)}
                                                style={{ flex: 1, padding: '9px', backgroundColor: D.green, color: D.black, border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.85em' }}
                                            >
                                                Accept
                                            </button>
                                            <button
                                                onClick={() => handleReject(inv)}
                                                style={{ flex: 1, padding: '9px', backgroundColor: 'transparent', color: D.red, border: `1px solid ${D.red}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.85em' }}
                                            >
                                                Reject
                                            </button>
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

export default MyInvitations;
