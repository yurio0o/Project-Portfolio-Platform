import React, { useState } from 'react';
import { MOCK_PROJECTS } from '../DummyData/dummy.jsx';

const getTheme = (light) => light ? {
  black: '#F7F4ED', black2: '#FFFFFF', black3: '#EFF0E8',
  border: '#DEDAD0', gold: '#A67C1E',
  white: '#1A1714', muted: '#6E6659', muted2: '#ABA498',
  green: '#1A6B3C',
  fontDisplay: "'Lora', Georgia, serif",
  fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
  radius: '22px', radiusLg: '28px',
} : {
  black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
  border: '#303030', gold: '#C9A84C',
  white: '#F9F6EE', muted: '#888070', muted2: '#5A554A',
  green: '#4CAF76',
  fontDisplay: "'Lora', Georgia, serif",
  fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
  radius: '22px', radiusLg: '28px',
};

function Projects({ user, setCurrentView, lightMode = false }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [favoriteToggle, setFavoriteToggle] = useState(0);

  const D = getTheme(lightMode);

  const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
  const realProjects = allUsers
    .filter(u => u.role === 'Student' && u.projects)
    .flatMap(u => u.projects
      .filter(p => p.visibility === 'public' && p.showOnPortfolio !== false)
      .map(p => {
        const finalDraft = (p.thesisDrafts || []).find(d => d.isFinal)
          || (p.thesisDraft ? { data: p.thesisDraft, name: p.thesisDraftName || 'thesis.pdf' } : null);
        const ratings = p.ratings || [];
        const avgRating = ratings.length ? Math.round((ratings.reduce((s, r) => s + r.stars, 0) / ratings.length) * 10) / 10 : null;
        return {
          id: p.id,
          title: p.title,
          author: u.firstName && u.lastName ? `${u.firstName} ${u.lastName}` : u.email,
          authorEmail: u.email,
          course: p.course,
          tags: p.programmingLanguages ? p.programmingLanguages.split(',').map(l => l.trim()) : [],
          description: [p.githubLink ? '🔗 GitHub' : '', p.demoVideoLink ? '🎬 Demo available' : ''].filter(Boolean).join(' · ') || 'No description provided.',
          githubLink: p.githubLink,
          demoVideoLink: p.demoVideoLink,
          reportLink: p.reportLink,
          finalDraft,
          avgRating,
          ratingCount: ratings.length,
        };
      })
    );

  const getEmployerFavorites = () => {
    if (!user || user.role !== 'Employer') return [];
    const users = JSON.parse(localStorage.getItem('guc_users')) || [];
    return users.find(u => u.email === user.email)?.favorites || [];
  };

  const toggleFavorite = (studentEmail) => {
    const users = JSON.parse(localStorage.getItem('guc_users')) || [];
    const updated = users.map(u => {
      if (u.email === user.email) {
        const favs = u.favorites || [];
        return { ...u, favorites: favs.includes(studentEmail) ? favs.filter(e => e !== studentEmail) : [...favs, studentEmail] };
      }
      return u;
    });
    localStorage.setItem('guc_users', JSON.stringify(updated));
    setFavoriteToggle(k => k + 1);
  };

  const hasAnyRealProjects = allUsers.some(u => u.role === 'Student' && u.projects && u.projects.length > 0);
  const allProjects = hasAnyRealProjects ? realProjects : MOCK_PROJECTS;

  const filteredProjects = allProjects.filter(project =>
    project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (project.tags && project.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))) ||
    project.course.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.author.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ backgroundColor: D.black, minHeight: '100vh', fontFamily: D.fontBody, color: D.white }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 32px' }}>

        {/* ── Header & Search ── */}
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <div style={{ width: '44px', height: '2px', backgroundColor: D.gold, margin: '0 auto 14px' }} />
          <h2 style={{ fontFamily: D.fontDisplay, fontSize: 'clamp(1.4rem, 2.5vw, 2rem)', fontWeight: 600, color: D.white, margin: '0 0 6px', lineHeight: 1.15 }}>GUC Project Showcase</h2>
          <p style={{ color: D.muted, margin: '0 0 28px', fontSize: '0.88rem' }}>Discover the latest lab work and bachelor projects from our students.</p>
          <div style={{ position: 'relative', maxWidth: '480px', margin: '0 auto' }}>
            <svg style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: D.muted, pointerEvents: 'none' }} width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
            <input
              type="text"
              placeholder="Search by title, course, or tech stack..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: '100%', padding: '11px 15px 11px 42px', borderRadius: D.radius, border: `1px solid ${D.border}`, backgroundColor: D.black3, color: D.white, fontFamily: D.fontBody, fontSize: '0.88rem', outline: 'none', boxSizing: 'border-box' }}
            />
          </div>
        </div>

        {/* ── Projects Grid — centered flex ── */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '18px', justifyContent: 'center' }}>
          {filteredProjects.length > 0 ? (
            filteredProjects.map(project => (
              <div
                key={project.id}
                style={{ flex: '0 1 340px', minWidth: '280px', background: D.black2, border: `1px solid ${D.border}`, borderRadius: D.radiusLg, padding: '24px', display: 'flex', flexDirection: 'column', boxShadow: lightMode ? '0 2px 12px rgba(0,0,0,0.08)' : '0 2px 12px rgba(0,0,0,0.18)', transition: 'all 0.3s ease' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = lightMode ? D.gold : 'rgba(201,168,76,0.35)'; e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = lightMode ? '0 12px 36px rgba(0,0,0,0.12)' : '0 12px 36px rgba(0,0,0,0.3)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = D.border; e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = lightMode ? '0 2px 12px rgba(0,0,0,0.08)' : '0 2px 12px rgba(0,0,0,0.18)'; }}
              >
                {/* Course + Author */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, color: D.gold, letterSpacing: '0.04em', textTransform: 'uppercase' }}>{project.course}</span>
                  <span style={{ color: D.muted, fontSize: '0.82rem', whiteSpace: 'nowrap', marginLeft: '8px' }}>{project.author}</span>
                </div>

                <h3 style={{ fontFamily: D.fontDisplay, fontSize: '1.15rem', fontWeight: 600, color: D.white, margin: '0 0 8px', lineHeight: 1.3 }}>{project.title}</h3>
                <p style={{ color: D.muted, fontSize: '0.85rem', margin: '0 0 14px', lineHeight: 1.5, flex: 1 }}>{project.description}</p>

                {/* Tags */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {project.tags.map((tag, i) => (
                    <span key={i} style={{ padding: '3px 10px', borderRadius: '8px', fontSize: '0.72rem', background: D.black3, color: D.muted, border: `1px solid ${D.border}` }}>{tag}</span>
                  ))}
                </div>

                {/* Rating */}
                <div style={{ marginTop: '14px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  {project.avgRating ? (
                    <>
                      {[1, 2, 3, 4, 5].map(s => (
                        <span key={s} style={{ fontSize: '0.95rem', color: Math.round(project.avgRating) >= s ? D.gold : D.border, lineHeight: 1 }}>★</span>
                      ))}
                      <span style={{ color: D.gold, fontSize: '0.78rem', fontWeight: 700, marginLeft: '2px' }}>{project.avgRating}/5</span>
                      <span style={{ color: D.muted2, fontSize: '0.75rem' }}>({project.ratingCount} {project.ratingCount === 1 ? 'rating' : 'ratings'})</span>
                    </>
                  ) : (
                    <span style={{ color: D.muted2, fontSize: '0.78rem', fontStyle: 'italic' }}>Not yet rated</span>
                  )}
                </div>

                {/* Employer: Save to favorites */}
                {user?.role === 'Employer' && project.authorEmail && (() => {
                  const isFav = getEmployerFavorites().includes(project.authorEmail);
                  return (
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleFavorite(project.authorEmail); }}
                      style={{ marginTop: '14px', padding: '9px 14px', backgroundColor: isFav ? (lightMode ? 'rgba(166,124,30,0.1)' : 'rgba(201,168,76,0.12)') : 'transparent', color: isFav ? D.gold : D.muted, border: `1px solid ${isFav ? D.gold : D.border}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 600, fontSize: '0.82rem', width: '100%', fontFamily: D.fontBody, transition: 'all 0.2s' }}
                    >
                      {isFav ? '★ Saved to Favorites' : '☆ Save Student to Favorites'}
                    </button>
                  );
                })()}

                {/* Instructor: Download thesis draft */}
                {project.course === 'Bachelor Project' && project.finalDraft && user?.role === 'Course Instructor' && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const link = document.createElement('a');
                      link.href = project.finalDraft.data;
                      link.download = project.finalDraft.name || 'Thesis_Draft.pdf';
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                    }}
                    style={{ marginTop: '14px', padding: '9px 14px', backgroundColor: 'rgba(76,175,118,0.12)', color: D.green, border: '1px solid rgba(76,175,118,0.3)', borderRadius: D.radius, cursor: 'pointer', fontWeight: 600, fontSize: '0.82rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontFamily: D.fontBody }}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
                    Download Thesis Draft
                  </button>
                )}
              </div>
            ))
          ) : (
            <div style={{ width: '100%', textAlign: 'center', padding: '60px', color: D.muted }}>
              <h3 style={{ fontFamily: D.fontDisplay, color: D.white, marginBottom: '8px' }}>
                {searchTerm ? `No projects found matching "${searchTerm}"` : 'No projects yet.'}
              </h3>
              <p style={{ margin: 0 }}>Try adjusting your search criteria.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Projects;
