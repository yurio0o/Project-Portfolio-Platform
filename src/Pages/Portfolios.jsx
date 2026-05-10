import React, { useState, useMemo } from 'react';
import { toggleSavePortfolio, isPortfolioSaved } from '../utils/savedItems';

// ── SYNCED DUMMY USERS ──
// These match the authors in the Projects search section
const HARDCODED_USERS = [
  {
    email: 'omar.tariq@student.guc.edu.eg',
    firstName: 'Omar',
    lastName: 'Tariq',
    role: 'Student',
    profileData: {
      major: 'Computer Science',
      faculty: 'IET',
      skills: 'Python, React, NLP, Machine Learning',
      status: 'Active',
      profilePic: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop',
      linkedin: 'linkedin.com/in/omartariq'
    },
    projects: [{ id: 'rec-1', visibility: 'public' }] // Linked to AI Resume project
  },
  {
    email: 'salma.youssef@student.guc.edu.eg',
    firstName: 'Salma',
    lastName: 'Youssef',
    role: 'Student',
    profileData: {
      major: 'Business Informatics',
      faculty: 'Management Technology',
      skills: 'JavaScript, Node.js, Tailwind, SQL',
      status: 'Active',
      profilePic: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop',
      linkedin: 'linkedin.com/in/salmayoussef'
    },
    projects: [{ id: 'rec-2', visibility: 'public' }] // Linked to Fintech project
  },
  {
    email: 'ahmed.hassan@student.guc.edu.eg',
    firstName: 'Ahmed',
    lastName: 'Hassan',
    role: 'Student',
    profileData: {
      major: 'Engineering',
      faculty: 'IET',
      skills: 'C++, Arduino, Python, Robotics',
      status: 'Active',
      profilePic: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop',
    },
    projects: [{ id: 'dummy-3', visibility: 'public' }]
  },
  {
    email: 'laila.kamel@student.guc.edu.eg',
    firstName: 'Laila',
    lastName: 'Kamel',
    role: 'Student',
    profileData: {
      major: 'Computer Science',
      faculty: 'IET',
      skills: 'React, Firebase, UI/UX, Cybersecurity',
      status: 'Active',
      profilePic: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop',
    },
    projects: [{ id: 'dummy-4', visibility: 'public' }]
  }
];

function Portfolios({ user, onBack, setCurrentView, setSelectedPortfolio, lightMode = false }) {
    const D = lightMode ? {
        black: '#F7F4ED', black2: '#FFFFFF', black3: '#EFF0E8',
        border: '#DEDAD0', gold: '#A67C1E',
        white: '#1A1714', muted: '#6E6659', muted2: '#ABA498',
        green: '#1A6B3C', red: '#C0392B',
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

    const [search, setSearch] = useState('');
    const [majorFilter, setMajorFilter] = useState('');
    const [skillFilter, setSkillFilter] = useState('');
    const [sortBy, setSortBy] = useState('name');
    const [savedPortfolios, setSavedPortfolios] = useState(new Set());

    // ── Logic: Use HARDCODED only ──
    const students = useMemo(() => HARDCODED_USERS, []);

    const majors = [...new Set(students.map(u => u.profileData?.major).filter(Boolean))].sort();
    const allSkills = [...new Set(
        students.flatMap(u => (u.profileData?.skills || '').split(',').map(s => s.trim()).filter(Boolean))
    )].sort();

    const portfolios = useMemo(() => {
        let list = students.map(u => ({
            email: u.email,
            name: `${u.firstName} ${u.lastName}`,
            major: u.profileData?.major || '',
            faculty: u.profileData?.faculty || '',
            skills: u.profileData?.skills || '',
            avatar: u.profileData?.profilePic || null,
            projectCount: (u.projects || []).length,
        }));

        if (search.trim()) {
            const q = search.toLowerCase();
            list = list.filter(p => p.name.toLowerCase().includes(q) || p.email.toLowerCase().includes(q));
        }
        if (majorFilter) list = list.filter(p => p.major === majorFilter);
        if (skillFilter) list = list.filter(p => p.skills.split(',').map(s => s.trim()).includes(skillFilter));
        
        if (sortBy === 'projects-desc') list.sort((a, b) => b.projectCount - a.projectCount);
        else if (sortBy === 'projects-asc') list.sort((a, b) => a.projectCount - b.projectCount);
        else list.sort((a, b) => a.name.localeCompare(b.name));

        return list;
    }, [search, majorFilter, skillFilter, sortBy, students]);

    const handleSavePortfolio = (email, name) => {
        const result = toggleSavePortfolio(user.email, email, name);
        setSavedPortfolios(prev => {
            const newSet = new Set(prev);
            if (result) newSet.add(email); else newSet.delete(email);
            return newSet;
        });
    };

    const isSaved = (email) => savedPortfolios.has(email) || (user && isPortfolioSaved(user.email, email));

    const inputStyle = {
        width: '100%', padding: '10px 14px', borderRadius: D.radius,
        border: `1px solid ${D.border}`, backgroundColor: D.black3,
        color: D.white, fontFamily: D.fontBody, fontSize: '0.88rem', outline: 'none'
    };
    const labelStyle = {
        display: 'block', marginBottom: '6px', fontSize: '0.72rem',
        fontWeight: 700, color: D.muted, letterSpacing: '0.05em', textTransform: 'uppercase'
    };

    return (
        <div style={{ padding: '40px 20px', display: 'flex', justifyContent: 'center', fontFamily: D.fontBody, backgroundColor: D.black, minHeight: '100vh' }}>
            <div style={{ width: '100%', maxWidth: '900px' }}>

                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '30px' }}>
                    {user?.role === 'Student' && (
                        <button
                            onClick={onBack}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: D.muted, display: 'inline-flex', alignItems: 'center', gap: '6px', fontFamily: D.fontBody, fontSize: '0.85rem', fontWeight: 500, padding: 0 }}
                            onMouseEnter={e => e.currentTarget.style.color = D.white}
                            onMouseLeave={e => e.currentTarget.style.color = D.muted}
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
                            Back
                        </button>
                    )}
                    <h2 style={{ margin: 0, fontFamily: D.fontDisplay, color: D.white, fontSize: '1.6rem', fontWeight: 700 }}>Student Portfolios</h2>
                </div>
{/* Filters */}
                <div style={{ backgroundColor: D.black2, border: `1px solid ${D.border}`, borderRadius: D.radiusLg, padding: '20px 24px', marginBottom: '24px' }}>
                    <div style={{ marginBottom: '16px' }}>
                        <label style={labelStyle}>Search by Name or Email</label>
                        <div style={{ position: 'relative' }}>
                            <svg style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: D.muted, pointerEvents: 'none' }} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                            <input
                                type="text"
                                placeholder="Search students..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                style={{ ...inputStyle, paddingLeft: '36px', boxSizing: 'border-box' }}
                            />
                        </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                        <div>
                            <label style={labelStyle}>Filter by Major</label>
                            <select value={majorFilter} onChange={e => setMajorFilter(e.target.value)} style={{ ...inputStyle, cursor: 'pointer', appearance: 'none', color: majorFilter ? D.white : D.muted, boxSizing: 'border-box' }}>
                                <option value="">All Majors</option>
                                {majors.map(m => <option key={m} value={m}>{m}</option>)}
                            </select>
                        </div>
                        <div>
                            <label style={labelStyle}>Filter by Skill</label>
                            <select value={skillFilter} onChange={e => setSkillFilter(e.target.value)} style={{ ...inputStyle, cursor: 'pointer', appearance: 'none', color: skillFilter ? D.white : D.muted, boxSizing: 'border-box' }}>
                                <option value="">All Skills</option>
                                {allSkills.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>
                    </div>
                    {(search || majorFilter || skillFilter) && (
                        <button
                            onClick={() => { setSearch(''); setMajorFilter(''); setSkillFilter(''); }}
                            style={{ marginTop: '16px', background: 'none', border: 'none', cursor: 'pointer', color: D.muted, fontFamily: D.fontBody, fontSize: '0.82rem', padding: 0 }}
                            onMouseEnter={e => e.currentTarget.style.color = D.red}
                            onMouseLeave={e => e.currentTarget.style.color = D.muted}
                        >
                            ✕ Clear filters
                        </button>
                    )}
                </div>

                {/* Results Count and Sort Controls */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '16px' }}>
                    <div style={{ color: D.muted, fontSize: '0.85rem' }}>
                        {portfolios.length} portfolio{portfolios.length !== 1 ? 's' : ''} found
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: D.muted, textTransform: 'uppercase', letterSpacing: '0.05em', marginRight: '4px' }}>Sort:</span>
                        {[
                            { id: 'name', label: 'Name (A–Z)' },
                            { id: 'projects-desc', label: 'Most Projects' },
                            { id: 'projects-asc', label: 'Fewest Projects' }
                        ].map(opt => (
                            <button
                                key={opt.id}
                                onClick={() => setSortBy(opt.id)}
                                style={{
                                    padding: '6px 14px', borderRadius: '20px',
                                    border: `1px solid ${sortBy === opt.id ? D.gold : D.border}`,
                                    backgroundColor: sortBy === opt.id ? 'rgba(201,168,76,0.1)' : 'transparent',
                                    color: sortBy === opt.id ? D.gold : D.muted,
                                    fontFamily: D.fontBody, fontSize: '0.82rem', fontWeight: 600,
                                    cursor: 'pointer', transition: 'all 0.2s'
                                }}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Results list */}
                {portfolios.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '60px 20px', color: D.muted2, backgroundColor: D.black2, borderRadius: D.radiusLg, border: `1px solid ${D.border}` }}>
                        <p style={{ margin: 0, fontStyle: 'italic' }}>No portfolios match your search.</p>
                    </div>
                ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {portfolios.map(p => {
                        const saved = isSaved(p.email);
                        return (
                            <div
                                key={p.email}
                                onClick={() => { setSelectedPortfolio(p.email); setCurrentView('public-portfolio'); }}
                                style={{ backgroundColor: D.black2, borderRadius: D.radiusLg, padding: '20px 24px', border: `1px solid ${D.border}`, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '16px', transition: 'all 0.2s', position: 'relative' }}
                                onMouseEnter={e => { e.currentTarget.style.borderColor = D.gold; e.currentTarget.style.backgroundColor = D.black3; }}
                                onMouseLeave={e => { e.currentTarget.style.borderColor = D.border; e.currentTarget.style.backgroundColor = D.black2; }}
                            >
                                {/* Avatar */}
                                <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'rgba(201,168,76,0.1)', border: `1px solid ${D.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.gold, flexShrink: 0, overflow: 'hidden' }}>
                                    {p.avatar
                                        ? <img src={p.avatar} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        : <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>{p.name.charAt(0).toUpperCase()}</span>
                                    }
                                </div>
                                {/* Info */}
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontWeight: 700, color: D.white, fontSize: '0.95rem', marginBottom: '3px' }}>{p.name}</div>
                                    <div style={{ color: D.muted, fontSize: '0.82rem', marginBottom: '6px' }}>{p.email}{p.major ? ` · ${p.major}` : ''}</div>
                                    {p.skills && (
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                           {p.skills.split(',').slice(0, 4).map((s, i) => s.trim() && (
                                                <span key={i} style={{ fontSize: '0.72rem', padding: '3px 12px', borderRadius: '20px', backgroundColor: 'rgba(201,168,76,0.1)', color: D.gold, border: '1px solid rgba(201,168,76,0.2)', fontWeight: 600 }}>
                                                    {s.trim()}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                {/* Project count */}
                                <div style={{ textAlign: 'center', flexShrink: 0, marginRight: '12px' }}>
                                    <div style={{ fontSize: '1.4rem', fontWeight: 700, color: D.gold, lineHeight: 1 }}>{p.projectCount}</div>
                                    <div style={{ fontSize: '0.72rem', color: D.muted, marginTop: '2px' }}>project{p.projectCount !== 1 ? 's' : ''}</div>
                                </div>
                                {/* Save button */}
                                {user && (user.role === 'Student' || user.role === 'Employer') && (
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleSavePortfolio(p.email, p.name); }}
                                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: saved ? D.gold : D.muted, padding: '8px' }}
                                    >
                                        <svg width="22" height="22" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
                                        </svg>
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

export default Portfolios;