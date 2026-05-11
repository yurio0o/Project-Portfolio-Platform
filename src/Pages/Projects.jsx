import React, { useState, useMemo } from 'react';

import { toggleSaveProject, isProjectSaved } from '../utils/savedItems';
const getTheme = (light) => light ? {
  black: '#F7F4ED', black2: '#FFFFFF', black3: '#EFF0E8',
  border: '#DEDAD0', gold: '#A67C1E',
  white: '#1A1714', muted: '#6E6659', muted2: '#ABA498',
  fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
  radius: '16px', radiusLg: '24px',
} : {
  black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
  border: '#303030', gold: '#C9A84C',
  white: '#F9F6EE', muted: '#888070', muted2: '#5A554A',
  fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
  radius: '16px', radiusLg: '24px',
};

// ── ADDED INSTRUCTOR FEEDBACK TO DUMMY DATA ──
const HARDCODED_PROJECTS = [
  {
    id: 'rec-1',
    title: 'AI-Powered Resume Analyzer',
    author: 'Omar Tariq',
    authorEmail: 'omar.tariq@student.guc.edu.eg',
    authorAvatar: 'https://i.pravatar.cc/150?u=omartariq',
    course: 'Bachelor Project',
    description: 'An intelligent system that parses resumes using NLP to extract skills, experience, and education, matching them against job descriptions with a percentage fit score.',
    programmingLanguages: 'Python, React, NLP, TensorFlow',
    tags: ['Python', 'React', 'NLP', 'TensorFlow'],
    createdAt: '2026-04-15T10:00:00Z',
    githubLink: 'https://github.com/omartariq/resume-analyzer',
    demoVideoLink: 'demo-link', 
    instructor: 'Dr. Slim',
    instructorEmail: 'dr.slim@guc.edu.eg',
    collaborators: [],
    avgRating: 4.9,
    ratingCount: 8,
    flagged: false,
    isDeactivated: false,
    isMock: true,
    visibility: 'public',
    instructorFeedback: [
      { 
        instructorEmail: 'dr.slim@guc.edu.eg', 
        instructorName: 'Dr. Slim', 
        comment: 'Excellent work on the NLP pipeline. The resume matching accuracy is impressive and the UI is clean and intuitive. Minor suggestion: add more edge case handling for non-standard resume formats.', 
        updatedAt: '2026-04-20T10:00:00Z' 
      }
    ]
  },
  {
    id: 'rec-2',
    title: 'FinTech Crypto Dashboard',
    author: 'Salma Youssef',
    authorEmail: 'salma.youssef@student.guc.edu.eg',
    authorAvatar: 'https://i.pravatar.cc/150?u=salmayoussef',
    course: 'Web Development',
    description: 'A real-time cryptocurrency tracking dashboard featuring live candlestick charts, portfolio management, and predictive market alerts using WebSockets.',
    programmingLanguages: 'JavaScript, Node.js, Tailwind, D3.js',
    tags: ['JavaScript', 'Node.js', 'Tailwind', 'WebSockets'],
    createdAt: '2026-05-01T14:30:00Z',
    githubLink: 'https://github.com/salma/crypto-dash',
    demoVideoLink: 'demo-link',
    instructor: 'Dr. Milena',
    instructorEmail: 'dr.milena@guc.edu.eg',
    collaborators: [],
    avgRating: 4.8,
    ratingCount: 5,
    flagged: false,
    isDeactivated: false,
    isMock: true,
    visibility: 'public',
   instructorFeedback: [
      { 
        instructorEmail: 'dr.milena@guc.edu.eg', 
        instructorName: 'Dr. Milena', 
        comment: 'Very well-structured dashboard with real-time data updates. The predictive analytics feature shows strong understanding of financial data. Consider adding more detailed error handling for API failures.', 
        updatedAt: '2026-05-05T09:30:00Z' 
      }
    ]
  },
  {
    id: 'rec-3',
    title: 'Cloud Data Pipeline Engine',
    author: 'Youssef Ahmed',
    authorEmail: 'youssef.ahmed@student.guc.edu.eg',
    authorAvatar: 'https://i.pravatar.cc/150?u=youssefahmed',
    course: 'Data Engineering',
    description: 'A scalable ETL pipeline built on AWS. It ingests massive datasets from multiple APIs, transforms them using Apache Spark, and loads them into a Redshift warehouse for analytics.',
    programmingLanguages: 'Python, AWS, Spark, SQL',
    tags: ['Python', 'AWS', 'Spark', 'ETL'],
    createdAt: '2026-03-22T09:15:00Z',
    githubLink: 'https://github.com/youssefa/data-pipeline',
    demoVideoLink: 'demo-link',
    instructor: 'Dr. Amr',
    instructorEmail: 'dr.amr@guc.edu.eg',
    collaborators: [],
    avgRating: 4.7,
    ratingCount: 12,
    flagged: false,
    isDeactivated: false,
    isMock: true,
    visibility: 'public',
    instructorFeedback: [
      { 
        instructorEmail: 'dr.amr@guc.edu.eg', 
        instructorName: 'Dr. Amr', 
        comment: 'Exceptional work on the ETL architecture. The cluster successfully handled the heavy data streams without bottlenecking, and your optimization of the Apache Spark transformations heavily reduced processing overhead. To take this to the next level, I suggest implementing automated dead-letter queues to isolate corrupted payloads without pausing the entire ingestion stream.', 
        updatedAt: '2026-03-25T11:00:00Z' 
      }
    ]
  },
   
  {
    id: 'rec-5',
    title: 'Agile Workflow Manager',
    author: 'Karim Hassan',
    authorEmail: 'karim.hassan@student.guc.edu.eg',
    authorAvatar: 'https://i.pravatar.cc/150?u=karimhassan',
    course: 'Project Management',
    description: 'A comprehensive SaaS platform for agile teams. It includes Kanban boards, automated sprint reports, resource allocation tracking, and integration with GitHub and Slack.',
    programmingLanguages: 'TypeScript, Angular, Express',
    tags: ['TypeScript', 'Angular', 'SaaS', 'Agile'],
    createdAt: '2026-02-10T11:20:00Z',
    githubLink: 'https://github.com/karimh/agile-manager',
    demoVideoLink: 'demo-link',
    instructor: 'Dr. Rania',
    instructorEmail: 'dr.rania@guc.edu.eg',
    collaborators: [],
    avgRating: 4.6,
    ratingCount: 15,
    flagged: false,
    isDeactivated: false,
    isMock: true,
    visibility: 'public'
  }
];

const formatDate = (dateStr) => {
  if (!dateStr) return null;
  try { return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }); }
  catch { return dateStr; }
};

function Projects({ user, setCurrentView, setSearchSelectedProject, setSelectedProject, lightMode = false }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCourse, setFilterCourse] = useState('');
  const [filterInstructor, setFilterInstructor] = useState('');
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');
  const [sortBy, setSortBy] = useState('date-desc');
  const [visibleCount, setVisibleCount] = useState(6);

  const D = getTheme(lightMode);

  const isAdmin = user?.role === 'Administrator';

  const allPublicProjects = useMemo(() => {
    return HARDCODED_PROJECTS;
  }, []);

  const courseOptions = useMemo(
    () => [...new Set(allPublicProjects.map(p => p.course).filter(Boolean))].sort(),
    [allPublicProjects]
  );

  const instructorOptions = useMemo(() => {
    const seen = new Map();
    allPublicProjects.forEach(p => {
      if (p.instructorEmail && p.instructor) seen.set(p.instructorEmail, p.instructor);
    });
    return Array.from(seen.entries()).map(([email, name]) => ({ email, name }));
  }, [allPublicProjects]);

  const filteredProjects = useMemo(() => {
    let result = allPublicProjects;

    if (searchTerm.trim()) {
      const lower = searchTerm.toLowerCase();
      result = result.filter(p => p.title.toLowerCase().includes(lower));
    }
    if (filterCourse) result = result.filter(p => p.course === filterCourse);
    if (filterInstructor) result = result.filter(p => p.instructorEmail === filterInstructor);
    if (filterDateFrom) result = result.filter(p => p.createdAt && p.createdAt >= filterDateFrom);
    if (filterDateTo) result = result.filter(p => p.createdAt && p.createdAt <= filterDateTo);

    const sorted = [...result];
    if (sortBy === 'date-desc') sorted.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
    else if (sortBy === 'date-asc') sorted.sort((a, b) => (a.createdAt || '').localeCompare(b.createdAt || ''));
    else if (sortBy === 'rating') sorted.sort((a, b) => (b.avgRating ?? -1) - (a.avgRating ?? -1));

    return sorted;
  }, [allPublicProjects, searchTerm, filterCourse, filterInstructor, filterDateFrom, filterDateTo, sortBy]);

  const hasFilters = filterCourse || filterInstructor || filterDateFrom || filterDateTo;

  const clearFilters = () => {
    setFilterCourse('');
    setFilterInstructor('');
    setFilterDateFrom('');
    setFilterDateTo('');
    setVisibleCount(6);
  };

  const handleSelectProject = (project) => {
    // 1. Explicitly clear stale portfolio data to fix the redirect bug
    if (setSelectedProject) setSelectedProject(null);

    if (project.isMock) {
      if (setSearchSelectedProject) setSearchSelectedProject(project);
      setCurrentView('public-project-detail');
      return;
    }
    const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const owner = allUsers.find(u => u.email === project.authorEmail);
    const p = owner?.projects?.find(proj => proj.id === project.id);
    const isOwner = user?.email === project.authorEmail;
    const isCollab = (p?.collaborators || []).some(c => c.email === user?.email);
    if (isOwner || isCollab) {
      if (setSearchSelectedProject) setSearchSelectedProject({ projectId: project.id, ownerEmail: project.authorEmail });
      setCurrentView('project-detail-from-search');
    } else {
      if (setSearchSelectedProject) setSearchSelectedProject(project);
      setCurrentView('public-project-detail');
    }
  };

  const resetCount = () => setVisibleCount(6);

  const D_input = {
    width: '100%', padding: '10px 14px', borderRadius: D.radius,
    border: `1px solid ${D.border}`, backgroundColor: D.black3,
    color: D.white, fontFamily: D.fontBody, fontSize: '0.85rem',
    outline: 'none', boxSizing: 'border-box',
    colorScheme: lightMode ? 'light' : 'dark',
  };
  const D_select = { ...D_input, cursor: 'pointer', appearance: 'none' };
  const D_label = {
    display: 'block', marginBottom: '6px', fontWeight: 700, color: D.muted,
    fontSize: '0.72rem', letterSpacing: '0.05em', textTransform: 'uppercase',
  };

  const visibleProjects = filteredProjects.slice(0, visibleCount);
  const remaining = filteredProjects.length - visibleCount;

  return (
    <div style={{ backgroundColor: D.black, minHeight: '100vh', fontFamily: D.fontBody, color: D.white }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '60px 42px' }}>

        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontFamily: D.fontBody, fontSize: '1.8rem', fontWeight: 700, color: D.white, margin: '0 0 6px' }}>Project Search</h1>
          <p style={{ color: D.muted, margin: 0, fontSize: '0.95rem' }}>Search and discover public projects from GUC students.</p>
        </div>

        {/* Search + Filter panel */}
        <div style={{ backgroundColor: D.black2, padding: '24px', borderRadius: D.radiusLg, border: `1px solid ${D.border}`, marginBottom: '24px' }}>

          {/* Title search */}
          <label style={D_label}>Search by Project Title</label>
          <div style={{ position: 'relative', marginBottom: '20px' }}>
            <svg style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: D.muted, pointerEvents: 'none' }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              placeholder="Search projects by title…"
              value={searchTerm}
              onChange={e => { setSearchTerm(e.target.value); resetCount(); }}
              style={{ ...D_input, padding: '11px 15px 11px 42px' }}
            />
          </div>

          {/* Filter controls */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={D_label}>Filter by Course</label>
              <select value={filterCourse} onChange={e => { setFilterCourse(e.target.value); resetCount(); }} style={D_select}>
                <option value="">All Courses</option>
                {courseOptions.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label style={D_label}>Filter by Instructor</label>
              <select value={filterInstructor} onChange={e => { setFilterInstructor(e.target.value); resetCount(); }} style={D_select}>
                <option value="">All Instructors</option>
                {instructorOptions.map(i => <option key={i.email} value={i.email}>{i.name}</option>)}
              </select>
            </div>
            <div>
              <label style={D_label}>Created After</label>
              <input type="date" value={filterDateFrom} onChange={e => { setFilterDateFrom(e.target.value); resetCount(); }} style={D_input} />
            </div>
            <div>
              <label style={D_label}>Created Before</label>
              <input type="date" value={filterDateTo} onChange={e => { setFilterDateTo(e.target.value); resetCount(); }} style={D_input} />
            </div>
          </div>

          {hasFilters && (
            <div style={{ marginTop: '16px' }}>
              <button
                onClick={clearFilters}
                style={{ padding: '7px 16px', backgroundColor: 'transparent', color: D.gold, border: `1px solid rgba(${lightMode ? '166,124,30' : '201,168,76'},0.4)`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 600, fontFamily: D.fontBody, fontSize: '0.82rem' }}
              >
                × Clear All Filters
              </button>
            </div>
          )}
        </div>

        {/* ✨ Recommended Projects Section ✨ */}
        {!searchTerm && !hasFilters && (
          <div style={{ marginBottom: '32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <span style={{ fontSize: '1.2rem' }}>✨</span>
              <h2 style={{ fontFamily: D.fontBody, fontSize: '1.1rem', fontWeight: 700, color: D.white, margin: 0 }}>
                Recommended Projects
              </h2>
            </div>

            {/* Tightened width layout using an 800px wrapper */}
            <div style={{ width: '100%' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
                {HARDCODED_PROJECTS.slice(0, 2).map(project => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    D={D}
                    lightMode={lightMode}
                    onClick={() => handleSelectProject(project)}
                    user={user}
                  />
                ))}
              </div>
            </div>
            <hr style={{ border: 'none', borderBottom: `1px solid ${D.border}`, marginTop: '32px', marginBottom: '8px' }} />
          </div>
        )}

        {/* Sort controls + count */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
          <span style={{ color: D.muted, fontSize: '0.85rem' }}>
            {filteredProjects.length} project{filteredProjects.length !== 1 ? 's' : ''} found
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ color: D.muted2, fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginRight: '4px' }}>Sort:</span>
            {[
              { key: 'date-desc', label: 'Newest' },
              { key: 'date-asc', label: 'Oldest' },
              { key: 'rating', label: 'Top Rated' },
            ].map(s => {
              const active = sortBy === s.key;
              return (
                <button
                  key={s.key}
                  onClick={() => setSortBy(s.key)}
                  style={{
                    padding: '6px 14px', borderRadius: D.radius,
                    border: `1px solid ${active ? D.gold : D.border}`,
                    backgroundColor: active ? (lightMode ? 'rgba(166,124,30,0.1)' : 'rgba(201,168,76,0.1)') : 'transparent',
                    color: active ? D.gold : D.muted,
                    fontWeight: active ? 700 : 500,
                    fontFamily: D.fontBody, fontSize: '0.82rem', cursor: 'pointer',
                    transition: 'all 0.15s',
                  }}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. LAYOUT FIX: Wrapped the mapping block in an 800px max-width wrapper so the cards have less width */}
       <div style={{ width: '100%' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {filteredProjects.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 40px', color: D.muted, backgroundColor: D.black2, borderRadius: D.radiusLg, border: `1px solid ${D.border}` }}>
                <div style={{ fontSize: '2.2rem', marginBottom: '12px' }}>🔍</div>
                <h3 style={{ fontFamily: D.fontBody, color: D.white, margin: '0 0 8px', fontWeight: 600 }}>
                  {searchTerm ? `No projects match "${searchTerm}"` : 'No projects match your filters'}
                </h3>
                <p style={{ margin: 0, fontSize: '0.9rem' }}>Try different search terms or clear your filters.</p>
              </div>
            ) : (
              <>
                {visibleProjects.map(project => (
                  <ProjectCard
                    key={`${project.authorEmail}-${project.id}`}
                    project={project}
                    D={D}
                    lightMode={lightMode}
                    onClick={() => handleSelectProject(project)}
                    user={user}
                  />
                ))}
                {remaining > 0 && (
                  <div style={{ textAlign: 'center', paddingTop: '8px' }}>
                    <button
                      onClick={() => setVisibleCount(c => c + 6)}
                      style={{ padding: '12px 36px', backgroundColor: 'transparent', color: D.gold, border: `1px solid rgba(${lightMode ? '166,124,30' : '201,168,76'},0.4)`, borderRadius: D.radiusLg, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.9rem', transition: 'all 0.15s' }}
                      onMouseEnter={e => { e.currentTarget.style.backgroundColor = lightMode ? 'rgba(166,124,30,0.08)' : 'rgba(201,168,76,0.08)'; }}
                      onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                    >
                      Load More ({remaining} remaining)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

function ProjectCard({ project, D, lightMode, onClick, user }) {
  const [hovered, setHovered] = useState(false);
  const isFlagged = project.flagged;
  const isDeactivated = project.isDeactivated;

  const [saved, setSaved] = useState(() => 
    user ? isProjectSaved(user.email, project.id, project.authorEmail) : false
  );

  const handleBookmark = (e) => {
    e.stopPropagation();           
    if (!user) return;
    
    const result = toggleSaveProject(user.email, project);
    setSaved(result);
  };

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? (lightMode ? 'rgba(166,124,30,0.03)' : 'rgba(201,168,76,0.03)') : D.black2,
        border: `1px solid ${isFlagged ? 'rgba(217,79,79,0.4)' : hovered ? D.gold : D.border}`,
        borderRadius: D.radiusLg,
        padding: '16px 20px',
        cursor: 'pointer',
        transition: 'all 0.18s ease',
        transform: hovered ? 'translateY(-2px)' : 'none',
        boxShadow: hovered ? '0 4px 16px rgba(0,0,0,0.15)' : '0 1px 4px rgba(0,0,0,0.06)',
        opacity: isDeactivated && !isFlagged ? 0.7 : 1,
        position: 'relative'
      }}
    >
      {(isFlagged || isDeactivated) && (
        <div style={{ display: 'flex', gap: '6px', marginBottom: '10px' }}>
          {isFlagged && (
            <span style={{ fontSize: '0.72rem', padding: '2px 8px', borderRadius: '6px', backgroundColor: 'rgba(217,79,79,0.1)', color: '#D94F4F', border: '1px solid rgba(217,79,79,0.3)', fontWeight: 700 }}>
              🚩 Flagged
            </span>
          )}
          {isDeactivated && (
            <span style={{ fontSize: '0.72rem', padding: '2px 8px', borderRadius: '6px', backgroundColor: 'rgba(136,128,112,0.1)', color: '#888070', border: '1px solid rgba(136,128,112,0.3)', fontWeight: 700 }}>
              Deactivated
            </span>
          )}
        </div>
      )}

      {user && (user.role === 'Student' || user.role === 'Employer') && (
        <button
          onClick={handleBookmark}
          title={saved ? 'Remove from saved' : 'Save project'}
          style={{
            position: 'absolute',
            top: '18px',
            right: '18px',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: saved ? D.gold : D.muted,
            padding: '6px',
            zIndex: 10
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
          </svg>
        </button>
      )}

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '10px' }}>
        <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: D.black3, border: `1px solid ${D.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.gold, overflow: 'hidden', flexShrink: 0 }}>
          {project.authorAvatar
            ? <img src={project.authorAvatar} alt={project.author} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            : <span style={{ fontSize: '0.88rem', fontWeight: 700 }}>{(project.author || '?').charAt(0).toUpperCase()}</span>
          }
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ color: D.white, fontSize: '0.92rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{project.author}</div>
          <div style={{ color: D.muted, fontSize: '0.78rem', marginTop: '1px' }}>
            {project.course}
            {project.instructor && <span style={{ color: D.muted2 }}> · {project.instructor}</span>}
          </div>
        </div>
        {project.createdAt && (
          <div style={{ color: D.muted2, fontSize: '0.75rem', flexShrink: 0, paddingTop: '2px', paddingRight: '36px' }}>
            {formatDate(project.createdAt)}
          </div>
        )}
      </div>

      <div style={{ marginLeft: '40px' }}>
        <h3 style={{ fontFamily: D.fontBody, fontSize: '1.12rem', fontWeight: 700, color: D.gold, margin: '0 0 5px', lineHeight: 1.25 }}>
          {project.title}
        </h3>
        <p style={{ color: D.muted, fontSize: '0.87rem', margin: '0 0 12px', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {project.description}
        </p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {(project.tags || []).slice(0, 4).map((tag, i) => (
              <span key={i} style={{ padding: '3px 10px', borderRadius: '20px', fontSize: '0.75rem', background: D.black3, color: D.muted, border: `1px solid ${D.border}` }}>{tag}</span>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
            {project.avgRating != null ? (
              <>
                <span style={{ color: D.gold, fontSize: '0.9rem' }}>★</span>
                <span style={{ color: D.white, fontSize: '0.83rem', fontWeight: 700 }}>{project.avgRating}</span>
                <span style={{ color: D.muted2, fontSize: '0.75rem' }}>({project.ratingCount})</span>
              </>
            ) : (
              <span style={{ color: D.muted2, fontSize: '0.75rem', fontStyle: 'italic' }}>Not rated</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Projects;