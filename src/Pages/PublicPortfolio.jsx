import React, { useState, useMemo } from 'react'; // Added useMemo here

// ── SYNCED DUMMY DATABASE ──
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
    projects: [
    {
        id: 'rec-1',
        title: 'AI-Powered Resume Analyzer',
        visibility: 'public',
        course: 'Bachelor Project',
        programmingLanguages: 'Python, React, NLP',
        description: 'An intelligent system using NLP to match resumes with job descriptions.',
        ratings: [{ stars: 5 }, { stars: 5 }, { stars: 4 }],
        createdAt: '2026-04-15',
        instructorFeedback: [
          { instructorEmail: 'dr.ali@guc.edu.eg', instructorName: 'Dr. Ali Hassan', comment: 'Excellent work on the NLP pipeline. The resume matching accuracy is impressive and the UI is clean and intuitive. Minor suggestion: add more edge case handling for non-standard resume formats.', updatedAt: '2026-04-20T10:00:00Z' }
        ]
      }
    ]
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
    projects: [
     {
        id: 'rec-2',
        title: 'FinTech Crypto Dashboard',
        visibility: 'public',
        course: 'Web Development',
        programmingLanguages: 'JavaScript, Node.js, Tailwind',
        description: 'Real-time crypto tracking with predictive analytics.',
        ratings: [{ stars: 5 }, { stars: 4 }],
        createdAt: '2026-05-01',
        instructorFeedback: [
          { instructorEmail: 'dr.mona@guc.edu.eg', instructorName: 'Dr. Mona Samir', comment: 'Very well-structured dashboard with real-time data updates. The predictive analytics feature shows strong understanding of financial data. Consider adding more detailed error handling for API failures.', updatedAt: '2026-05-05T09:30:00Z' }
        ]
      }
    ]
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
    projects: [
     {
        id: 'dummy-3',
        title: 'Smart City Traffic IoT',
        visibility: 'public',
        course: 'Embedded Systems',
        programmingLanguages: 'C++, Arduino, Python',
        description: 'An IoT system for dynamic traffic signal control.',
        ratings: [{ stars: 5 }, { stars: 4 }, { stars: 5 }],
        createdAt: '2026-03-20',
        instructorFeedback: [
          { instructorEmail: 'dr.karim@guc.edu.eg', instructorName: 'Dr. Karim Nabil', comment: 'Outstanding hardware-software integration. The traffic control algorithm handles edge cases well. The Python data logging component is particularly well-designed. Recommend exploring MQTT for more scalable sensor communication.', updatedAt: '2026-03-25T14:00:00Z' }
        ]
      }
    ]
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
    projects: [
     {
        id: 'dummy-4',
        title: 'E-Health Patient Portal',
        visibility: 'public',
        course: 'Software Engineering',
        programmingLanguages: 'React, Firebase, Node.js',
        description: 'Secure platform for patients to access medical records.',
        ratings: [{ stars: 5 }, { stars: 4 }],
        createdAt: '2026-02-10',
        instructorFeedback: [
          { instructorEmail: 'dr.sara@guc.edu.eg', instructorName: 'Dr. Sara Fouad', comment: 'Impressive implementation of security features and HIPAA-compliant data handling. The Firebase authentication integration is seamless. Suggest adding two-factor authentication and an audit log for sensitive record access.', updatedAt: '2026-02-15T11:00:00Z' }
        ]
      }
    ]
  }
];

function PublicPortfolio({ ownerEmail, user, onBack, setCurrentView, setSelectedProject, lightMode = false }) {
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

    const owner = useMemo(() => {
        const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        return HARDCODED_USERS.find(u => u.email === ownerEmail) || allUsers.find(u => u.email === ownerEmail);
    }, [ownerEmail]);

    if (!owner) return (
        <div style={{ padding: '40px', textAlign: 'center', color: D.muted, backgroundColor: D.black, minHeight: '100vh' }}>
            Portfolio not found.
        </div>
    );

    const profile = owner.profileData || {};
    const name = owner.firstName && owner.lastName ? `${owner.firstName} ${owner.lastName}` : ownerEmail;
    const publicProjects = (owner.projects || []).filter(p => p.visibility === 'public' && p.showOnPortfolio !== false && !p.flagged && !p.isDeactivated);

    return (
        <div style={{ padding: '40px 20px', display: 'flex', justifyContent: 'center', fontFamily: D.fontBody, backgroundColor: D.black, minHeight: '100vh' }}>
            <div style={{ width: '100%', maxWidth: '820px' }}>

             {/* Back Button */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '28px' }}>
                    <button
                        onClick={onBack}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: D.muted, display: 'inline-flex', alignItems: 'center', gap: '6px', fontFamily: D.fontBody, fontSize: '0.85rem', fontWeight: 500, padding: 0 }}
                        onMouseEnter={e => e.currentTarget.style.color = D.white}
                        onMouseLeave={e => e.currentTarget.style.color = D.muted}
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
                        Back
                    </button>
                </div>

              {/* Profile Card */}
                <div style={{ backgroundColor: D.black2, border: `1px solid ${D.border}`, borderRadius: D.radiusLg, padding: '28px', marginBottom: '24px', display: 'flex', alignItems: 'flex-start', gap: '20px' }}>
                    <div style={{ width: '72px', height: '72px', borderRadius: '16px', backgroundColor: 'rgba(201,168,76,0.1)', border: `1px solid ${D.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.gold, flexShrink: 0, overflow: 'hidden' }}>
                        {profile.profilePic
                            ? <img src={profile.profilePic} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            : <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                        }
                    </div>
                    <div style={{ flex: 1 }}>
                        <h2 style={{ margin: '0 0 4px', fontFamily: D.fontDisplay, color: D.white, fontSize: '1.4rem', fontWeight: 700 }}>{name}</h2>
                        <p style={{ margin: '0 0 10px', color: D.muted, fontSize: '0.88rem' }}>{owner.email}</p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                            {profile.major && <span style={{ fontSize: '0.78rem', padding: '3px 10px', borderRadius: '8px', backgroundColor: 'rgba(201,168,76,0.1)', color: D.gold, border: '1px solid rgba(201,168,76,0.2)', fontWeight: 600 }}>{profile.major}</span>}
                            {profile.faculty && <span style={{ fontSize: '0.78rem', padding: '3px 10px', borderRadius: '8px', backgroundColor: D.black3, color: D.muted, border: `1px solid ${D.border}`, fontWeight: 600 }}>{profile.faculty}</span>}
                            {profile.status && <span style={{ fontSize: '0.78rem', padding: '3px 10px', borderRadius: '8px', backgroundColor: profile.status === 'Active' ? 'rgba(76,175,118,0.1)' : 'rgba(217,79,79,0.1)', color: profile.status === 'Active' ? D.green : D.red, border: `1px solid ${profile.status === 'Active' ? 'rgba(76,175,118,0.2)' : 'rgba(217,79,79,0.2)'}`, fontWeight: 600 }}>{profile.status}</span>}
                        </div>
                        {profile.skills && (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                {profile.skills.split(',').map((s, i) => s.trim() && (
                                    <span key={i} style={{ fontSize: '0.75rem', padding: '3px 12px', borderRadius: '20px', backgroundColor: D.black3, color: D.muted, border: `1px solid ${D.border}`, fontWeight: 600 }}>
                                        {s.trim()}
                                    </span>
                                ))}
                            </div>
                        )}
                        {profile.linkedin && (
                            <div style={{ marginTop: '10px' }}>
                                <a href={profile.linkedin.startsWith('http') ? profile.linkedin : `https://${profile.linkedin}`} target="_blank" rel="noreferrer" style={{ color: D.gold, fontSize: '0.85rem', textDecoration: 'none' }}>
                                    LinkedIn ↗
                                </a>
                            </div>
                        )}
                    </div>
                </div>

                {/* Projects Section */}
                <h3 style={{ margin: '0 0 16px', fontFamily: D.fontDisplay, color: D.white, fontSize: '1.1rem', fontWeight: 600 }}>
                    Projects <span style={{ color: D.muted, fontWeight: 400, fontSize: '0.9rem' }}>({publicProjects.length})</span>
                </h3>

                {publicProjects.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: D.muted2, backgroundColor: D.black2, borderRadius: D.radiusLg, border: `1px solid ${D.border}`, fontStyle: 'italic' }}>
                        <p style={{ margin: 0 }}>No public projects yet.</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {publicProjects.map(project => {
                            const ratings = project.ratings || [];
                            const avg = ratings.length ? Math.round((ratings.reduce((s, r) => s + r.stars, 0) / ratings.length) * 10) / 10 : null;
                            return (
                                <div
                                    key={project.id}
                                    onClick={() => {
                                        if (setSelectedProject && setCurrentView) {
                                            setSelectedProject({
                                                ...project,
                                                author: name,
                                                authorEmail: owner.email,
                                                authorAvatar: profile.profilePic || null,
                                                tags: project.programmingLanguages ? project.programmingLanguages.split(',').map(l => l.trim()) : [],
                                                avgRating: avg,
                                                ratingCount: ratings.length
                                            });
                                            setCurrentView('public-project-detail');
                                        }
                                    }}
                                    style={{ backgroundColor: D.black2, border: `1px solid ${D.border}`, borderRadius: D.radiusLg, padding: '20px 24px', cursor: 'pointer', transition: 'all 0.2s' }}
                                    onMouseEnter={e => { e.currentTarget.style.borderColor = D.gold; e.currentTarget.style.backgroundColor = D.black3; }}
                                    onMouseLeave={e => { e.currentTarget.style.borderColor = D.border; e.currentTarget.style.backgroundColor = D.black2; }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div style={{ flex: 1 }}>
                                            <h4 style={{ margin: '0 0 6px', fontFamily: D.fontDisplay, color: D.white, fontSize: '1rem', fontWeight: 600 }}>{project.title}</h4>
                                            <span style={{ fontSize: '0.75rem', backgroundColor: 'rgba(201,168,76,0.12)', color: D.gold, padding: '2px 8px', borderRadius: '6px', fontWeight: 700 }}>{project.course}</span>
                                            {project.programmingLanguages && (
                                                <div style={{ marginTop: '10px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                                  {project.programmingLanguages.split(',').map((l, i) => l.trim() && (
                                                    <span key={i} style={{ fontSize: '0.72rem', padding: '3px 12px', borderRadius: '20px', backgroundColor: D.black3, color: D.muted, border: `1px solid ${D.border}` }}>{l.trim()}</span>
                                                ))}
                                                </div>
                                            )}
                                        </div>
                                        <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: '12px' }}>
                                            {avg !== null ? (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'flex-end' }}>
                                                    <span style={{ color: D.gold, fontSize: '0.9rem' }}>★</span>
                                                    <span style={{ color: D.white, fontSize: '0.85rem', fontWeight: 600 }}>{avg}</span>
                                                </div>
                                            ) : (
                                                <span style={{ color: D.muted2, fontSize: '0.78rem', fontStyle: 'italic' }}>Not rated</span>
                                            )}
                                            <div style={{ color: D.muted2, fontSize: '0.75rem', marginTop: '4px' }}>Created: {project.createdAt}</div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

export default PublicPortfolio;