import React, { useState, useEffect } from 'react';

function MyInvitations({ user, onBack, setCurrentView, setSelectedProject }) {
    const [invitations, setInvitations]   = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [successMsg, setSuccessMsg]     = useState('');

    // ── Design tokens ──
    const D = {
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

        const allNotifs = JSON.parse(localStorage.getItem('guc_notifications')) || [];
        setNotifications(
            allNotifs
                .filter(n => n.toEmail === user.email)
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        );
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

    const markAllRead = () => {
        const all = JSON.parse(localStorage.getItem('guc_notifications')) || [];
        const upd = all.map(n => n.toEmail === user.email ? { ...n, read: true } : n);
        localStorage.setItem('guc_notifications', JSON.stringify(upd));
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    };

    const unread = notifications.filter(n => !n.read).length;

    const STATUS_COLORS = {
        Pending:  { bg: 'rgba(201,168,76,0.12)',   color: D.gold },
        Accepted: { bg: 'rgba(76,175,118,0.12)',   color: D.green },
        Rejected: { bg: 'rgba(217,79,79,0.12)',    color: D.red },
    };

    return (
        <div style={{ padding: '40px 20px', maxWidth: '700px', margin: '0 auto', fontFamily: D.fontBody }}>

            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '30px' }}>
                <button
                    onClick={onBack}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: D.muted, display: 'inline-flex', alignItems: 'center', gap: '6px', fontFamily: D.fontBody, fontSize: '0.85rem', fontWeight: 500, padding: 0, transition: 'color 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.color = D.white}
                    onMouseLeave={e => e.currentTarget.style.color = D.muted}
                >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>
                    Back
                </button>
                <h2 style={{ margin: 0, fontFamily: D.fontDisplay, color: D.white, fontSize: '1.6rem', fontWeight: 700 }}>My Invitations</h2>
            </div>

            {/* Success alert */}
            {successMsg && (
                <div style={{ backgroundColor: 'rgba(76,175,118,0.1)', border: '1px solid rgba(76,175,118,0.3)', color: D.green, padding: '12px', borderRadius: D.radius, marginBottom: '20px', textAlign: 'center', fontWeight: 600, fontSize: '0.88rem' }}>
                    {successMsg}
                </div>
            )}

            {/* Notifications */}
            {notifications.length > 0 && (
                <div style={{ backgroundColor: D.black2, borderRadius: D.radiusLg, padding: '20px 24px', border: `1px solid ${D.border}`, marginBottom: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                        <h3 style={{ margin: 0, fontFamily: D.fontDisplay, color: D.white, fontSize: '0.95rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                            Notifications
                            {unread > 0 && (
                                <span style={{ fontSize: '0.78em', backgroundColor: D.red, color: D.white, padding: '2px 8px', borderRadius: '10px' }}>{unread}</span>
                            )}
                        </h3>
                        {unread > 0 && (
                            <button
                                onClick={markAllRead}
                                style={{ fontSize: '0.82em', color: D.gold, background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, fontFamily: D.fontBody }}
                            >
                                Mark all read
                            </button>
                        )}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {notifications.map(n => (
                            <div key={n.id} style={{ padding: '10px 14px', backgroundColor: n.read ? D.black3 : 'rgba(201,168,76,0.06)', borderRadius: '12px', border: `1px solid ${n.read ? D.border : 'rgba(201,168,76,0.2)'}` }}>
                                <p style={{ margin: 0, color: D.white, fontSize: '0.88em' }}>{n.message}</p>
                                <p style={{ margin: '4px 0 0 0', color: D.muted2, fontSize: '0.76em' }}>{new Date(n.createdAt).toLocaleString()}</p>
                            </div>
                        ))}
                    </div>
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
                                <div key={`${inv.projectId}-${inv.id}`} style={{ padding: '16px', borderRadius: D.radius, border: `1px solid ${D.border}`, backgroundColor: D.black3 }}>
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
                                    {inv.status === 'Accepted' && setCurrentView && setSelectedProject && (
                                        <button
                                            onClick={() => { setSelectedProject({ projectId: inv.projectId, ownerEmail: inv.ownerEmail }); setCurrentView('project-detail'); }}
                                            style={{ marginTop: '10px', padding: '7px 14px', backgroundColor: 'transparent', color: D.gold, border: `1px solid rgba(201,168,76,0.4)`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 600, fontFamily: D.fontBody, fontSize: '0.85em' }}
                                        >
                                            View Project →
                                        </button>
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
