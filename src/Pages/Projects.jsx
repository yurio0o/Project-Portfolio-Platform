import React, { useState } from 'react';
import { MOCK_PROJECTS } from '../DummyData/dummy.jsx';

const getTheme = (light) => light ? {
  black: '#F7F4ED', black2: '#FFFFFF', black3: '#EFF0E8',
  border: '#DEDAD0', gold: '#A67C1E',
  white: '#1A1714', muted: '#6E6659', muted2: '#ABA498',
  green: '#1A6B3C',
  fontDisplay: "'Lora', Georgia, serif",
  fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
  radius: '16px', radiusLg: '24px',
} : {
  black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
  border: '#303030', gold: '#C9A84C',
  white: '#F9F6EE', muted: '#888070', muted2: '#5A554A',
  green: '#4CAF76',
  fontDisplay: "'Lora', Georgia, serif",
  fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
  radius: '16px', radiusLg: '24px',
};

function Projects({ user, setCurrentView, lightMode = false }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [favoriteToggle, setFavoriteToggle] = useState(0);
  const [selectedProject, setSelectedProject] = useState(null); // State for the detail modal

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
          authorAvatar: u.profileData?.profilePicture || u.profilePicture || null,
          course: p.course,
          tags: p.programmingLanguages ? p.programmingLanguages.split(',').map(l => l.trim()) : [],
          description: p.description || 'No detailed description provided for this project.',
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

  const labelStyle = { display: 'block', marginBottom: '8px', fontWeight: 700, color: D.muted, fontSize: '0.72rem', letterSpacing: '0.05em', textTransform: 'uppercase' };

  return (
    <div style={{ backgroundColor: D.black, minHeight: '100vh', fontFamily: D.fontBody, color: D.white }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '60px 32px' }}>

        {/* ── Header ── */}
        <div style={{ marginBottom: '30px' }}>
          <h1 style={{ fontFamily: D.fontBody, fontSize: '1.8rem', fontWeight: 600, color: D.white, margin: '0 0 6px', lineHeight: 1.15 }}>Project Showcase</h1>
          <p style={{ color: D.muted, margin: '0 0 28px', fontSize: '0.95rem' }}>Discover the latest lab work and bachelor projects from our students.</p>
        </div>

        {/* ── Search ── */}
        <div style={{
          backgroundColor: D.black2,
          padding: '24px',
          borderRadius: D.radiusLg,
          border: `1px solid ${D.border}`,
          marginBottom: '32px'
        }}>
          <label style={labelStyle}>Search Projects</label>
          <div style={{ position: 'relative' }}>
            <svg style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: D.muted, pointerEvents: 'none' }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
            <input
              type="text"
              placeholder="Search by title, course, author, or tech stack..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: '100%', padding: '11px 15px 11px 42px', borderRadius: D.radius, border: `1px solid ${D.border}`, backgroundColor: D.black3, color: D.white, fontFamily: D.fontBody, fontSize: '0.88rem', outline: 'none', boxSizing: 'border-box' }}
            />
          </div>
        </div>

        <div style={{ marginBottom: '20px', color: D.muted, fontSize: '0.85rem' }}>
          {filteredProjects.length} project{filteredProjects.length !== 1 ? 's' : ''} found
        </div>

        {/* ── Projects List (LinkedIn Style) ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filteredProjects.length > 0 ? (
            filteredProjects.map(project => (
              <div
                key={project.id}
                onClick={() => setSelectedProject(project)}
                style={{ 
                  background: D.black2, 
                  border: `1px solid ${D.border}`, 
                  borderRadius: D.radiusLg, 
                  padding: '24px', 
                  cursor: 'pointer', 
                  transition: 'all 0.2s ease',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
                }}
                onMouseEnter={e => { 
                  e.currentTarget.style.borderColor = D.gold; 
                  e.currentTarget.style.backgroundColor = lightMode ? 'rgba(166,124,30,0.03)' : 'rgba(201,168,76,0.03)';
                  e.currentTarget.style.transform = 'translateY(-2px)'; 
                }}
                onMouseLeave={e => { 
                  e.currentTarget.style.borderColor = D.border; 
                  e.currentTarget.style.backgroundColor = D.black2;
                  e.currentTarget.style.transform = 'none'; 
                }}
              >
                {/* Header (Author & Course) */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: D.black3, border: `1px solid ${D.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.gold, overflow: 'hidden', flexShrink: 0 }}>
                    {project.authorAvatar
                      ? <img src={project.authorAvatar} alt={project.author} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      : <span style={{ fontSize: '0.9rem', fontWeight: 700 }}>{project.author.charAt(0).toUpperCase()}</span>
                    }
                  </div>
                  <div>
                    <div style={{ color: D.white, fontSize: '0.95rem', fontWeight: 600 }}>{project.author}</div>
                    <div style={{ color: D.muted, fontSize: '0.8rem' }}>{project.course}</div>
                  </div>
                </div>

                {/* Body (Title, Desc, Tags) */}
                <div style={{ marginLeft: '48px' }}>
                  <h3 style={{ fontFamily: D.fontBody, fontSize: '1.25rem', fontWeight: 600, color: D.gold, margin: '0 0 6px', lineHeight: 1.3 }}>{project.title}</h3>
                  <p style={{ color: D.muted, fontSize: '0.9rem', margin: '0 0 16px', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {project.description}
                  </p>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                    {/* Tags */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {project.tags.map((tag, i) => (
                        <span key={i} style={{ padding: '4px 12px', borderRadius: '20px', fontSize: '0.78rem', background: D.black3, color: D.muted, border: `1px solid ${D.border}` }}>{tag}</span>
                      ))}
                    </div>

                    {/* Ratings */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                      {project.avgRating ? (
                        <>
                          <span style={{ color: D.gold, fontSize: '1rem', lineHeight: 1 }}>★</span>
                          <span style={{ color: D.white, fontSize: '0.85rem', fontWeight: 600 }}>{project.avgRating}</span>
                          <span style={{ color: D.muted2, fontSize: '0.8rem' }}>({project.ratingCount})</span>
                        </>
                      ) : (
                        <span style={{ color: D.muted2, fontSize: '0.8rem', fontStyle: 'italic' }}>Not rated</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div style={{ width: '100%', textAlign: 'center', padding: '60px', color: D.muted, backgroundColor: D.black2, borderRadius: D.radiusLg, border: `1px solid ${D.border}` }}>
              <h3 style={{ fontFamily: D.fontBody, color: D.white, marginBottom: '8px' }}>
                {searchTerm ? `No projects found matching "${searchTerm}"` : 'No projects yet.'}
              </h3>
              <p style={{ margin: 0 }}>Try adjusting your search criteria.</p>
            </div>
          )}
        </div>
      </div>

      {/* ── Detail Modal ── */}
      {selectedProject && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000, padding: '20px' }}>
          <div style={{ backgroundColor: D.black2, border: `1px solid ${D.border}`, borderTop: `3px solid ${D.gold}`, borderRadius: D.radiusLg, width: '100%', maxWidth: '700px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column' }}>

            <div style={{ padding: '32px' }}>
              {/* Modal Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                <div>
                  <h2 style={{ margin: '0 0 6px', fontFamily: D.fontBody, color: D.white, fontSize: '1.5rem', fontWeight: 700 }}>{selectedProject.title}</h2>
                  <div style={{ color: D.gold, fontWeight: 600, fontSize: '0.95rem' }}>{selectedProject.course}</div>
                </div>
                <button
                  onClick={() => setSelectedProject(null)}
                  style={{ fontSize: '24px', background: 'none', border: 'none', cursor: 'pointer', color: D.muted, lineHeight: 1, padding: '4px' }}
                >
                  ×
                </button>
              </div>

              {/* Author Info */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px', paddingBottom: '20px', borderBottom: `1px solid ${D.border}` }}>
               <div style={{ width: '44px', height: '44px', borderRadius: '50%', backgroundColor: D.black3, border: `1px solid ${D.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.gold, overflow: 'hidden', flexShrink: 0 }}>
                  {selectedProject.authorAvatar
                    ? <img src={selectedProject.authorAvatar} alt={selectedProject.author} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : <span style={{ fontSize: '1.1rem', fontWeight: 700 }}>{selectedProject.author.charAt(0).toUpperCase()}</span>
                  }
                </div>
                <div>
                  <div style={{ color: D.white, fontSize: '1rem', fontWeight: 600 }}>{selectedProject.author}</div>
                  <div style={{ color: D.muted, fontSize: '0.85rem' }}>Project Author</div>
                </div>
              </div>

              {/* Description */}
              <div style={{ marginBottom: '24px' }}>
                <h4 style={{ color: D.white, fontFamily: D.fontBody, marginBottom: '8px', fontWeight: 600 }}>About this Project</h4>
                <p style={{ color: D.muted, lineHeight: '1.65', margin: 0, fontSize: '0.95rem' }}>{selectedProject.description}</p>
              </div>

              {/* Technologies */}
              <div style={{ marginBottom: '24px' }}>
                <h4 style={{ color: D.white, fontFamily: D.fontBody, marginBottom: '10px', fontWeight: 600 }}>Technologies Used</h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {selectedProject.tags.length > 0 ? selectedProject.tags.map((tag, i) => (
                    <span key={i} style={{ padding: '6px 14px', borderRadius: '20px', fontSize: '0.85rem', background: D.black3, color: D.white, border: `1px solid ${D.border}` }}>{tag}</span>
                  )) : <span style={{ color: D.muted2, fontSize: '0.9rem', fontStyle: 'italic' }}>Not specified</span>}
                </div>
              </div>

              {/* Links Area */}
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '30px' }}>
                {selectedProject.githubLink && (
                   <a href={selectedProject.githubLink} target="_blank" rel="noreferrer" style={{ padding: '10px 16px', background: D.black3, color: D.white, border: `1px solid ${D.border}`, borderRadius: D.radius, textDecoration: 'none', fontSize: '0.85rem', fontWeight: 600 }}>
                     View Repository
                   </a>
                )}
                {selectedProject.demoVideoLink && (
                   <a href={selectedProject.demoVideoLink} target="_blank" rel="noreferrer" style={{ padding: '10px 16px', background: D.black3, color: D.white, border: `1px solid ${D.border}`, borderRadius: D.radius, textDecoration: 'none', fontSize: '0.85rem', fontWeight: 600 }}>
                     Watch Demo
                   </a>
                )}
              </div>
            </div>

            {/* Modal Actions Bottom */}
            <div style={{ padding: '20px 32px', borderTop: `1px solid ${D.border}`, display: 'flex', gap: '12px', background: D.black3, borderBottomLeftRadius: D.radiusLg, borderBottomRightRadius: D.radiusLg }}>
              
              {/* Employer: Save to favorites */}
              {user?.role === 'Employer' && selectedProject.authorEmail && (() => {
                const isFav = getEmployerFavorites().includes(selectedProject.authorEmail);
                return (
                  <button
                    onClick={() => toggleFavorite(selectedProject.authorEmail)}
                    style={{ flex: 1, padding: '12px', backgroundColor: isFav ? 'transparent' : D.gold, color: isFav ? D.gold : D.black, border: `1px solid ${isFav ? D.gold : 'transparent'}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem', fontFamily: D.fontBody }}
                  >
                    {isFav ? 'Saved to Favorites' : 'Save Student to Favorites'}
                  </button>
                );
              })()}

              {/* Instructor: Download thesis draft */}
              {selectedProject.course === 'Bachelor Project' && selectedProject.finalDraft && user?.role === 'Course Instructor' && (
                <button
                  onClick={() => {
                    const link = document.createElement('a');
                    link.href = selectedProject.finalDraft.data;
                    link.download = selectedProject.finalDraft.name || 'Thesis_Draft.pdf';
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }}
                  style={{ flex: 1, padding: '12px', backgroundColor: D.gold, color: D.black, border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem', fontFamily: D.fontBody }}
                >
                  Download Thesis Draft
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Projects;