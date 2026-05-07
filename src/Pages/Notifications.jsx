
import React, { useState, useEffect } from 'react';

function Notifications({ user, onBack }) {
    const [notifications, setNotifications] = useState([]);

    const D = {
        black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
        border: '#303030', gold: '#C9A84C',
        white: '#F9F6EE', muted: '#888070', muted2: '#5A554A',
        green: '#4CAF76', red: '#D94F4F',
        fontDisplay: "'Lora', Georgia, serif",
        fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
        radius: '22px', radiusLg: '28px',
    };

    useEffect(() => { loadNotifications(); }, [user]);

    const loadNotifications = () => {
        if (!user?.email) return;
        const allNotifs = JSON.parse(localStorage.getItem('guc_notifications')) || [];
        setNotifications(
            allNotifs
                .filter(n => n.toEmail === user.email)
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        );
    };

    const markAllRead = () => {
        const all = JSON.parse(localStorage.getItem('guc_notifications')) || [];
        const upd = all.map(n => n.toEmail === user.email ? { ...n, read: true } : n);
        localStorage.setItem('guc_notifications', JSON.stringify(upd));
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    };

    const unread = notifications.filter(n => !n.read).length;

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
                <h2 style={{ margin: 0, fontFamily: D.fontDisplay, color: D.white, fontSize: '1.6rem', fontWeight: 700 }}>Notifications</h2>
            </div>

            <div style={{ backgroundColor: D.black2, borderRadius: D.radiusLg, padding: '20px 24px', border: `1px solid ${D.border}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <h3 style={{ margin: 0, fontFamily: D.fontDisplay, color: D.white, fontSize: '0.95rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                        All Notifications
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

                {notifications.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: D.muted2 }}>
                        <p style={{ margin: 0, fontStyle: 'italic' }}>No notifications yet.</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {notifications.map(n => (
                            <div key={n.id} style={{ padding: '10px 14px', backgroundColor: n.read ? D.black3 : 'rgba(201,168,76,0.06)', borderRadius: '12px', border: `1px solid ${n.read ? D.border : 'rgba(201,168,76,0.2)'}` }}>
                                <p style={{ margin: 0, color: D.white, fontSize: '0.88em' }}>{n.message}</p>
                                <p style={{ margin: '4px 0 0 0', color: D.muted2, fontSize: '0.76em' }}>{new Date(n.createdAt).toLocaleString()}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Notifications;
