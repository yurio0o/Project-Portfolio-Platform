import React, { useState } from 'react';
import { MOCK_PROJECTS } from '../DummyData/dummy.jsx';

function Projects({ user, setCurrentView }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [favoriteToggle, setFavoriteToggle] = useState(0);

  // Load public projects from all students in localStorage
  const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
  const realProjects = allUsers
    .filter(u => u.role === 'Student' && u.projects)
    .flatMap(u => u.projects
      // Req 20: only public projects; Req 22: only those marked to show on portfolio
      .filter(p => p.visibility === 'public' && p.showOnPortfolio !== false)
      .map(p => {
        // Req 24: only the final draft is visible publicly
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

  // Use dummy data only if the student has created no projects at all
  const hasAnyRealProjects = allUsers.some(u => u.role === 'Student' && u.projects && u.projects.length > 0);
  const allProjects = hasAnyRealProjects ? realProjects : MOCK_PROJECTS;

  const filteredProjects = allProjects.filter(project =>
    project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (project.tags && project.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))) ||
    project.course.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.author.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const accentColor = '#6366F1'; 

  return (
    <div style={{ padding: '40px 20px', maxWidth: '1200px', margin: '0 auto', fontFamily: "'Space Grotesk', sans-serif" }}>
      
      {/* Header & Search Section */}
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        marginBottom: '50px', 
        gap: '20px' 
      }}>
        <div>
          <h1 style={{ margin: '0 0 10px 0', fontSize: '2.5em', color: '#111' }}>GUC Project Showcase</h1>
          <p style={{ margin: '0', color: '#666', fontSize: '1.1em' }}>Discover the latest lab work and bachelor projects from our students.</p>
        </div>
        
        <div style={{ position: 'relative', width: '100%', maxWidth: '500px' }}>
          <svg style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: '#888' }} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <input 
            type="text" 
            placeholder="Search by title, course, or tech stack..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ 
              width: '100%', 
              padding: '14px 14px 14px 45px', 
              borderRadius: '12px', 
              border: '1px solid #ddd', 
              backgroundColor: '#f9fafb', 
              color: '#333',
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: '1em',
              boxSizing: 'border-box',
              outline: 'none',
              boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)'
            }} 
          />
        </div>
      </div>

      {/* Projects Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '25px' }}>
        {filteredProjects.length > 0 ? (
          filteredProjects.map(project => (
            <div 
              key={project.id} 
              className="project-card"
              style={{ 
                backgroundColor: '#ffffff', 
                borderRadius: '16px', 
                padding: '25px', 
                border: '1px solid #eaeaea', 
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '0 4px 12px rgba(0,0,0,0.05)', 
                cursor: 'pointer'
              }}
            >
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                <span style={{ backgroundColor: 'rgba(99, 102, 241, 0.1)', color: accentColor, padding: '4px 10px', borderRadius: '6px', fontSize: '0.8em', fontWeight: 'bold', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '60%' }}>
                  {project.course}
                </span>
                <span style={{ color: '#888', fontSize: '0.9em', whiteSpace: 'nowrap' }}>{project.author}</span>
              </div>
              
              <h3 style={{ margin: '0 0 10px 0', color: '#222', fontSize: '1.4em' }}>{project.title}</h3>
              <p style={{ margin: '0 0 20px 0', color: '#555', fontSize: '0.95em', lineHeight: '1.5', flex: 1 }}>{project.description}</p>
              
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: 'auto' }}>
                {project.tags.map((tag, index) => (
                  <span key={index} style={{ backgroundColor: '#f3f4f6', color: '#444', padding: '4px 10px', borderRadius: '4px', fontSize: '0.8em', border: '1px solid #e5e7eb' }}>
                    {tag}
                  </span>
                ))}
              </div>

              {/* Public rating display */}
              <div style={{ marginTop: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                {project.avgRating ? (
                  <>
                    {[1,2,3,4,5].map(s => (
                      <span key={s} style={{ fontSize: '1em', color: Math.round(project.avgRating) >= s ? '#f59e0b' : '#d1d5db', lineHeight: 1 }}>★</span>
                    ))}
                    <span style={{ color: '#92400e', fontSize: '0.78em', fontWeight: 'bold' }}>{project.avgRating}/5</span>
                    <span style={{ color: '#aaa', fontSize: '0.75em' }}>({project.ratingCount} {project.ratingCount === 1 ? 'rating' : 'ratings'})</span>
                  </>
                ) : (
                  <span style={{ color: '#ccc', fontSize: '0.78em', fontStyle: 'italic' }}>Not yet rated</span>
                )}
              </div>

              {/* Employer: Save student to favorites */}
              {user?.role === 'Employer' && project.authorEmail && (() => {
                const isFav = getEmployerFavorites().includes(project.authorEmail);
                return (
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleFavorite(project.authorEmail); }}
                    style={{ marginTop: '16px', padding: '10px 15px', backgroundColor: isFav ? '#f5f3ff' : '#f9fafb', color: isFav ? '#7c3aed' : '#64748b', border: `1px solid ${isFav ? '#ddd6fe' : '#e5e7eb'}`, borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.9em', width: '100%', fontFamily: "'Space Grotesk', sans-serif" }}
                  >
                    {isFav ? '★ Saved to Favorites' : '☆ Save Student to Favorites'}
                  </button>
                );
              })()}

              {/* Req 24: Only the final draft is downloadable by instructors */}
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
                      style={{ 
                        marginTop: '20px', 
                        padding: '10px 15px', 
                        backgroundColor: '#10B981', 
                        color: 'white', 
                        border: 'none', 
                        borderRadius: '8px', 
                        cursor: 'pointer', 
                        fontWeight: 'bold', 
                        fontSize: '0.9em', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        gap: '8px', 
                        fontFamily: "'Space Grotesk', sans-serif" 
                      }}
                  >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                      Download Thesis Draft
                  </button>
              )}

            </div>
          ))
        ) : (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '60px', color: '#888' }}>
            <h3>No projects found matching "{searchTerm}"</h3>
            <p>Try adjusting your search criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Projects;