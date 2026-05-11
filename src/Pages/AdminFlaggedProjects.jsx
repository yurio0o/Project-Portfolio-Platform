import React, { useState, useEffect } from 'react';

function AdminFlaggedProjects({ user, onBack, lightMode = false }) {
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

    const [flaggedProjects, setFlaggedProjects] = useState([]);
    const [successMsg, setSuccessMsg] = useState('');

    const loadFlagged = () => {
        const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const results = [];
        allUsers.forEach(u => {
            (u.projects || []).forEach(p => {
                if (p.flagged) {
                    results.push({
                        ...p,
                        ownerEmail: u.email,
                        ownerName: u.firstName && u.lastName ? `${u.firstName} ${u.lastName}` : u.email,
                    });
                }
            });
        });
        results.sort((a, b) => new Date(b.flaggedAt) - new Date(a.flaggedAt));
        setFlaggedProjects(results);
    };

    useEffect(() => { loadFlagged(); }, []);

    const showSuccess = (msg) => {
        setSuccessMsg(msg);
        setTimeout(() => setSuccessMsg(''), 3000);
    };

    const handleReactivate = (ownerEmail, projectId) => {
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
                    }
                )
            };
        });
        localStorage.setItem('guc_users', JSON.stringify(updated));
        showSuccess('Project reactivated successfully.');
        loadFlagged();
    };

    const formatDate = (d) => {
        if (!d) return '—';
        try { return new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }); }
        catch { return d; }
    };

    const appealStatusBadge = (appeal) => {
        if (!appeal) return <span style={{ color: D.muted2, fontSize: '0.75rem', fontStyle: 'italic' }}>No appeal</span>;
        const colors = {
            Pending:  { bg: 'rgba(201,168,76,0.12)', color: D.gold },
            Approved: { bg: 'rgba(76,175,118,0.12)', color: D.green },
            Rejected: { bg: 'rgba(217,79,79,0.12)',  color: D.red },
        };
        const c = colors[appeal.status] || colors.Pending;
        return (
            <span style={{ fontSize: '0.72rem', padding: '3px 10px', borderRadius: '8px', backgroundColor: c.bg, color: c.color, fontWeight: 700 }}>
                Appeal: {appeal.status}
            </span>
        );
    };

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
                        Flagged Projects
                        <span style={{ marginLeft: '10px', fontSize: '0.95rem', fontWeight: 400, color: D.muted, fontFamily: D.fontBody }}>
                            ({flaggedProjects.length})
                        </span>
                    </h2>
                </div>

                {successMsg && (
                    <div style={{ backgroundColor: 'rgba(76,175,118,0.1)', border: '1px solid rgba(76,175,118,0.3)', color: D.green, padding: '12px', borderRadius: D.radius, marginBottom: '20px', textAlign: 'center', fontWeight: 600, fontSize: '0.88rem' }}>
                        {successMsg}
                    </div>
                )}

                {flaggedProjects.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '60px 20px', color: D.muted2, backgroundColor: D.black2, borderRadius: D.radiusLg, border: `1px solid ${D.border}`, fontStyle: 'italic' }}>
                        <p style={{ margin: 0 }}>No flagged projects at this time.</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {flaggedProjects.map(p => (
                            <div
                                key={`${p.ownerEmail}-${p.id}`}
                                style={{ backgroundColor: D.black2, border: `1px solid rgba(217,79,79,0.3)`, borderRadius: D.radiusLg, padding: '24px' }}
                            >
                                {/* Title + badges */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px', gap: '12px' }}>
                                    <div style={{ flex: 1 }}>
                                        <h3 style={{ margin: '0 0 6px', fontFamily: D.fontDisplay, color: D.white, fontSize: '1.05rem', fontWeight: 600 }}>{p.title}</h3>
                                        <span style={{ fontSize: '0.75rem', backgroundColor: 'rgba(201,168,76,0.12)', color: D.gold, padding: '2px 8px', borderRadius: '6px', fontWeight: 700 }}>{p.course}</span>
                                    </div>
                                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexShrink: 0, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                                        <span style={{ fontSize: '0.72rem', padding: '3px 10px', borderRadius: '8px', backgroundColor: 'rgba(217,79,79,0.1)', color: D.red, border: '1px solid rgba(217,79,79,0.3)', fontWeight: 700 }}>
                                            Flagged
                                        </span>
                                        {p.isDeactivated && (
                                            <span style={{ fontSize: '0.72rem', padding: '3px 10px', borderRadius: '8px', backgroundColor: D.black3, color: D.muted, border: `1px solid ${D.border}`, fontWeight: 700 }}>
                                                Deactivated
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Metadata grid */}
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '16px' }}>
                                    <MetaBlock label="Owner" value={p.ownerName} sub={p.ownerEmail} D={D} />
                                    <MetaBlock label="Flagged By" value={p.flaggedByName || p.flaggedBy} sub={p.flaggedBy !== p.flaggedByName ? p.flaggedBy : null} D={D} />
                                    <MetaBlock label="Flag Date" value={formatDate(p.flaggedAt)} D={D} />
                                    <div>
                                        <div style={{ fontSize: '0.72rem', fontWeight: 700, color: D.muted, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '5px' }}>Appeal Status</div>
                                        {appealStatusBadge(p.appeal)}
                                    </div>
                                </div>

                                {/* Flag reason */}
                                <div style={{ backgroundColor: D.black3, borderRadius: '12px', padding: '12px 14px', border: `1px solid rgba(217,79,79,0.2)`, marginBottom: p.appeal ? '12px' : '16px' }}>
                                    <div style={{ fontSize: '0.7rem', fontWeight: 700, color: D.red, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>Flag Reason</div>
                                    <p style={{ margin: 0, color: D.muted, fontSize: '0.88rem', lineHeight: 1.5 }}>{p.flagReason}</p>
                                </div>

                                {/* Appeal message */}
                                {p.appeal && (
                                    <div style={{ backgroundColor: D.black3, borderRadius: '12px', padding: '12px 14px', border: `1px solid rgba(201,168,76,0.2)`, marginBottom: '16px' }}>
                                        <div style={{ fontSize: '0.7rem', fontWeight: 700, color: D.gold, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>
                                            Student Appeal · {formatDate(p.appeal.submittedAt)}
                                        </div>
                                        <p style={{ margin: 0, color: D.muted, fontSize: '0.88rem', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{p.appeal.message}</p>
                                    </div>
                                )}

                                {/* Reactivate action */}
                                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                    <button
                                        onClick={() => handleReactivate(p.ownerEmail, p.id)}
                                        style={{ padding: '8px 20px', backgroundColor: D.green, color: '#ffeeee', border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.85rem' }}
                                        onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
                                        onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                                    >
                                        Reactivate Project
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

function MetaBlock({ label, value, sub, D }) {
    return (
        <div>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: D.muted, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>{label}</div>
            <div style={{ color: D.white, fontSize: '0.85rem', fontWeight: 600 }}>{value || '—'}</div>
            {sub && <div style={{ color: D.muted2, fontSize: '0.78rem' }}>{sub}</div>}
        </div>
    );
}

export default AdminFlaggedProjects;
