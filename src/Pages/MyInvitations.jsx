import React, { useState, useEffect } from 'react';

function MyInvitations({ user, onBack, setCurrentView, setSelectedProject }) {
    const [invitations, setInvitations]   = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [successMsg, setSuccessMsg]     = useState('');

    const accentColor = '#0056b3';

    useEffect(() => { loadData(); }, [user]);

    const loadData = () => {
        if (!user?.email) return;
        const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];

        // Collect all invitations addressed to this user across every project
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
        Pending:  { bg: 'rgba(217,119,6,0.1)',   color: '#d97706' },
        Accepted: { bg: 'rgba(16,185,129,0.1)',  color: '#10B981' },
        Rejected: { bg: 'rgba(220,53,69,0.1)',   color: '#dc3545' },
    };

    return (
        <div style={{ padding: '40px 20px', maxWidth: '700px', margin: '0 auto', fontFamily: "'Space Grotesk', sans-serif" }}>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '30px' }}>
                <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#666', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.9em', padding: 0 }}>← Back</button>
                <h2 style={{ margin: 0, color: '#111', fontSize: '1.6em' }}>My Invitations</h2>
            </div>

            {successMsg && (
                <div style={{ backgroundColor: 'rgba(40,167,69,0.1)', border: '1px solid #28a745', color: '#28a745', padding: '12px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center', fontWeight: 'bold' }}>
                    {successMsg}
                </div>
            )}

            {/* Notifications */}
            {notifications.length > 0 && (
                <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '20px 24px', border: '1px solid #eaeaea', marginBottom: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                        <h3 style={{ margin: 0, color: '#111', fontSize: '1em', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            Notifications
                            {unread > 0 && <span style={{ fontSize: '0.78em', backgroundColor: '#dc3545', color: 'white', padding: '2px 8px', borderRadius: '10px' }}>{unread}</span>}
                        </h3>
                        {unread > 0 && (
                            <button onClick={markAllRead} style={{ fontSize: '0.82em', color: accentColor, background: 'none', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>Mark all read</button>
                        )}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {notifications.map(n => (
                            <div key={n.id} style={{ padding: '10px 14px', backgroundColor: n.read ? '#f9fafb' : 'rgba(0,86,179,0.04)', borderRadius: '8px', border: `1px solid ${n.read ? '#eaeaea' : 'rgba(0,86,179,0.15)'}` }}>
                                <p style={{ margin: 0, color: '#333', fontSize: '0.88em' }}>{n.message}</p>
                                <p style={{ margin: '4px 0 0 0', color: '#bbb', fontSize: '0.76em' }}>{new Date(n.createdAt).toLocaleString()}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Invitations */}
            <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '20px 24px', border: '1px solid #eaeaea' }}>
                <h3 style={{ margin: '0 0 16px 0', color: '#111', fontSize: '1em' }}>Project Invitations</h3>
                {invitations.length === 0
                    ? <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}><p style={{ margin: 0 }}>No invitations received yet.</p></div>
                    : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {invitations.map(inv => {
                                const sc = STATUS_COLORS[inv.status] || STATUS_COLORS.Pending;
                                return (
                                    <div key={`${inv.projectId}-${inv.id}`} style={{ padding: '16px', borderRadius: '12px', border: '1px solid #eaeaea', backgroundColor: '#f9fafb' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: inv.status === 'Pending' ? '12px' : '0' }}>
                                            <div>
                                                <div style={{ fontWeight: 'bold', color: '#111', fontSize: '0.95em' }}>{inv.projectTitle}</div>
                                                <div style={{ color: '#888', fontSize: '0.82em', marginTop: '2px' }}>
                                                    Invited by {inv.ownerName} · {inv.projectCourse}
                                                </div>
                                                <div style={{ color: '#888', fontSize: '0.82em' }}>Role: {inv.toRole}</div>
                                            </div>
                                            <span style={{ fontSize: '0.78em', backgroundColor: sc.bg, color: sc.color, padding: '3px 10px', borderRadius: '6px', fontWeight: 'bold', flexShrink: 0 }}>{inv.status}</span>
                                        </div>
                                        {inv.status === 'Pending' && (
                                            <div style={{ display: 'flex', gap: '10px' }}>
                                                <button onClick={() => handleAccept(inv)} style={{ flex: 1, padding: '8px', backgroundColor: '#10B981', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.88em' }}>Accept</button>
                                                <button onClick={() => handleReject(inv)} style={{ flex: 1, padding: '8px', backgroundColor: '#ffffff', color: '#dc3545', border: '1px solid #dc3545', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.88em' }}>Reject</button>
                                            </div>
                                        )}
                                        {inv.status === 'Accepted' && setCurrentView && setSelectedProject && (
                                            <button
                                                onClick={() => { setSelectedProject({ projectId: inv.projectId, ownerEmail: inv.ownerEmail }); setCurrentView('project-detail'); }}
                                                style={{ marginTop: '10px', padding: '7px 14px', backgroundColor: 'transparent', color: accentColor, border: `1px solid ${accentColor}`, borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.85em' }}
                                            >
                                                View Project →
                                            </button>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )
                }
            </div>
        </div>
    );
}

export default MyInvitations;
