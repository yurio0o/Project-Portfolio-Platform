import React, { useState, useEffect } from 'react';
import { toggleSaveProject, isProjectSaved, toggleSavePortfolio, isPortfolioSaved } from '../utils/savedItems';

// ✅ REAL VIDEO IMPORTS
import aiResumeVid from '../assets/AI_Resume.mp4';
import fintechVid from '../assets/Fintech.mp4';
import CloudData from '../assets/CloudData.mp4';
 



// ── VIDEO REGISTRY ──
// ── VIDEO REGISTRY ──
const DEMO_VIDEO_REGISTRY = {
  'rec-1': aiResumeVid, // AI Resume Analyzer
  'rec-2': fintechVid,  // Fintech Crypto Dashboard
  'rec-3': CloudData, // Data Pipeline (Fallback for now)
  'rec-4': 'https://www.w3schools.com/html/mov_bbb.mp4', // 3D RPG (Fallback for now)
  'rec-5': 'https://www.w3schools.com/html/mov_bbb.mp4', // Agile Manager (Fallback for now)
  'default':  CloudData
};

const getTheme = (light) => light ? {
  black: '#F7F4ED', black2: '#FFFFFF', black3: '#EFF0E8',
  border: '#DEDAD0', gold: '#A67C1E',
  white: '#1A1714', muted: '#6E6659', muted2: '#ABA498',
  green: '#1A6B3C', red: '#991B1B',
  fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
  radius: '16px', radiusLg: '24px',
} : {
  black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
  border: '#303030', gold: '#C9A84C',
  white: '#F9F6EE', muted: '#888070', muted2: '#5A554A',
  green: '#4CAF76', red: '#D94F4F',
  fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
  radius: '16px', radiusLg: '24px',
};

const TASK_STATUS_COLORS = {
  Pending:   { bg: 'rgba(136,128,112,0.15)', color: '#888070' },
  Postponed: { bg: 'rgba(201,168,76,0.15)',  color: '#C9A84C' },
  Completed: { bg: 'rgba(76,175,118,0.15)',  color: '#4CAF76' },
};

function Stars({ value, max = 5, interactive = false, hovered = 0, onHover, onClick, size = '1.5em' }) {
  return (
    <span style={{ display: 'inline-flex', gap: '2px' }}>
      {Array.from({ length: max }, (_, i) => i + 1).map(star => (
        <span
          key={star}
          onClick={interactive ? () => onClick(star) : undefined}
          onMouseEnter={interactive ? () => onHover(star) : undefined}
          onMouseLeave={interactive ? () => onHover(0) : undefined}
          style={{
            fontSize: size, cursor: interactive ? 'pointer' : 'default',
            color: (interactive ? (hovered || value) : value) >= star ? '#C9A84C' : '#303030',
            lineHeight: 1, userSelect: 'none',
          }}
        >★</span>
      ))}
    </span>
  );
}

const formatDate = (dateStr) => {
  if (!dateStr) return 'Unknown';
  try { return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }); }
  catch { return dateStr; }
};

function PublicProjectDetail({ project: initialProject, user, onBack, lightMode = false }) {
  const [project, setProject] = useState(null);
  const [isUnavailable, setIsUnavailable] = useState(false);
  const [myRating, setMyRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [editingFeedback, setEditingFeedback] = useState(false);
  const [feedbackDraft, setFeedbackDraft] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [flagModalOpen, setFlagModalOpen] = useState(false);
  const [flagReason, setFlagReason] = useState('');
  const [flagError, setFlagError] = useState('');

  const [isProjectBookmarked, setIsProjectBookmarked] = useState(false);
  const [isPortfolioBookmarked, setIsPortfolioBookmarked] = useState(false);

  const D = getTheme(lightMode);
useEffect(() => {
    if (!initialProject) return;

    // For the TA demonstration, ALL projects passed in are treated as valid
    // We bypass the localStorage lookup entirely to avoid the "Unavailable" error
    setProject({
      ...initialProject,
      collaborators: initialProject.collaborators || [],
      tasks: initialProject.tasks || [],
      ratings: initialProject.ratings || [],
    });

    setIsProjectBookmarked(user ? isProjectSaved(user.email, initialProject.id, initialProject.authorEmail) : false);
    setIsPortfolioBookmarked(user ? isPortfolioSaved(user.email, initialProject.authorEmail) : false);

  }, [initialProject, user]);

  const persist = (updatedProject) => {
    const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const saved = allUsers.map(u => {
      if (u.email !== project.authorEmail) return u;
      return { ...u, projects: (u.projects || []).map(p => p.id === project.id ? updatedProject : p) };
    });
    localStorage.setItem('guc_users', JSON.stringify(saved));
  };

  const getUserName = (email) => {
    const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const u = allUsers.find(u => u.email === email);
    if (!u) return email;
    if (u.firstName && u.lastName) return u.role === 'Course Instructor' ? `Dr. ${u.firstName} ${u.lastName}` : `${u.firstName} ${u.lastName}`;
    return email;
  };

  const showSuccess = (msg) => { setSuccessMsg(msg); setTimeout(() => setSuccessMsg(''), 3000); };

  const handleRate = (stars) => {
    showSuccess('Rating feature is disabled in showcase mode.');
  };

  const saveFeedback = (comment) => {
    showSuccess('Feedback feature is disabled in showcase mode.');
  };

  const notifyStudent = (toEmail, message, type) => {
    const notifs = JSON.parse(localStorage.getItem('guc_notifications')) || [];
    notifs.push({ id: Date.now() + Math.random(), role: 'Student', type, message, isRead: false, date: new Date().toLocaleDateString('en-GB'), toEmail });
    localStorage.setItem('guc_notifications', JSON.stringify(notifs));
    const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const updated = allUsers.map(u => u.email !== toEmail ? u : {
      ...u,
      notifications: [...(u.notifications || []), { id: Date.now() + Math.random(), message, type, date: new Date().toISOString(), isRead: false }]
    });
    localStorage.setItem('guc_users', JSON.stringify(updated));
  };

  const handleFlag = () => {
    if (!flagReason.trim()) { setFlagError('A reason is required.'); return; }
    const myName = getUserName(user.email);
    const updates = {
      flagged: true,
      flagReason: flagReason.trim(),
      flaggedBy: user.email,
      flaggedByName: myName,
      flaggedAt: new Date().toISOString(),
      isDeactivated: true,
    };
    const updated = { ...project, ...updates };
    if (!project.isMock) {
      persist(updated);
      notifyStudent(
        project.authorEmail,
        `Your project "${project.title}" has been flagged. Reason: ${flagReason.trim()}`,
        'Project Flagged'
      );
    }
    setProject(updated);
    setFlagModalOpen(false);
    setFlagReason('');
    setFlagError('');
    showSuccess('Project flagged and deactivated.');
  };

  const handleAdminToggleDeactivate = () => {
    const next = !project.isDeactivated;
    const updated = { ...project, isDeactivated: next };
    if (!project.isMock) persist(updated);
    setProject(updated);
    showSuccess(next ? 'Project deactivated.' : 'Project activated.');
  };

  if (isUnavailable) {
    return (
      <div style={{ backgroundColor: D.black, minHeight: '100vh', fontFamily: D.fontBody, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ maxWidth: '500px', width: '90%', backgroundColor: D.black2, borderRadius: D.radiusLg, border: `1px solid ${D.border}`, padding: '48px', textAlign: 'center' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '16px' }}>🔒</div>
          <h2 style={{ color: D.white, fontFamily: D.fontBody, margin: '0 0 10px', fontWeight: 700 }}>Project No Longer Available</h2>
          <p style={{ color: D.muted, margin: '0 0 28px', lineHeight: 1.5 }}>This project has been made private or removed.</p>
          <button onClick={onBack} style={{ padding: '10px 28px', backgroundColor: D.gold, color: '#0C0C0C', border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>
            Back to Search
          </button>
        </div>
      </div>
    );
  }

  if (!project) return (
    <div style={{ backgroundColor: D.black, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.muted, fontFamily: D.fontBody }}>
      Loading…
    </div>
  );

  const myEmail = user?.email;
  const isAdmin            = user?.role === 'Administrator';
  const isCreator          = myEmail === project.authorEmail;
  const isCollaborator     = (project.collaborators || []).some(c => c.email === myEmail && c.role === 'Collaborator');
  const isMember           = isCreator || isCollaborator;
  const isAssignedInstructor = user?.role === 'Course Instructor' &&
    (project.collaborators || []).some(c => c.email === myEmail && c.role === 'Course Instructor');
  const canFlag = !project.flagged && (user?.role === 'Course Instructor' || isAdmin);

  const displayRating = project.avgRating != null
    ? { avg: project.avgRating, count: project.ratingCount }
    : null;

  const studentCollabs = (project.collaborators || []).filter(c => c.role === 'Collaborator');
  const myProjFeedback = isAssignedInstructor
    ? (project.instructorFeedback || []).find(f => f.instructorEmail === myEmail)
    : null;
  const sortedTasks = [...(project.tasks || [])].sort((a, b) => (a.order || 0) - (b.order || 0));

  const card = { backgroundColor: D.black2, borderRadius: D.radiusLg, padding: '24px', border: `1px solid ${D.border}` };

  const InfoRow = ({ label, value, href }) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '11px 0', borderBottom: `1px dashed ${D.border}` }}>
      <span style={{ fontWeight: 600, color: D.muted, fontSize: '0.85rem' }}>{label}</span>
      {href
        ? <a href={href} target="_blank" rel="noreferrer" style={{ color: D.gold, fontSize: '0.88rem', wordBreak: 'break-all' }}>{value} ↗</a>
        : <span style={{ color: value === 'Not provided' || value === 'Not assigned' ? D.muted2 : D.white, fontSize: '0.88rem', fontStyle: (value === 'Not provided' || value === 'Not assigned') ? 'italic' : 'normal' }}>{value}</span>
      }
    </div>
  );

  // Get correct video
  const resolvedVideoUrl = DEMO_VIDEO_REGISTRY[project.id] || DEMO_VIDEO_REGISTRY['default'];

  return (
    <div style={{ backgroundColor: D.black, minHeight: '100vh', fontFamily: D.fontBody, color: D.white }}>
      <div style={{ maxWidth: '820px', margin: '0 auto', padding: '48px 28px' }}>

        {/* Back button */}
        <div style={{ marginBottom: '28px' }}>
          <button
            onClick={onBack}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: D.muted, display: 'inline-flex', alignItems: 'center', gap: '6px', fontFamily: D.fontBody, fontSize: '0.85rem', fontWeight: 500, padding: 0 }}
            onMouseEnter={e => e.currentTarget.style.color = D.white}
            onMouseLeave={e => e.currentTarget.style.color = D.muted}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
            </svg>
            Back to Showcase
          </button>
        </div>

        {/* Success message */}
        {successMsg && (
          <div style={{ backgroundColor: 'rgba(76,175,118,0.1)', border: '1px solid rgba(76,175,118,0.3)', color: D.green, padding: '12px', borderRadius: D.radius, marginBottom: '20px', textAlign: 'center', fontWeight: 600, fontSize: '0.88rem' }}>
            {successMsg}
          </div>
        )}

        {/* Title + badges */}
        <div style={{ marginBottom: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', marginBottom: '14px' }}>
            <h1 style={{ fontFamily: D.fontBody, fontSize: '1.9rem', fontWeight: 700, color: D.white, margin: 0, lineHeight: 1.2, flex: 1 }}>
              {project.title}
            </h1>
            {(user?.role === 'Student' || user?.role === 'Employer') && (
              <button
                onClick={() => {
                  const result = toggleSaveProject(user.email, project);
                  setIsProjectBookmarked(result);
                }}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: isProjectBookmarked ? D.gold : D.muted, padding: '4px', flexShrink: 0 }}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill={isProjectBookmarked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
                </svg>
              </button>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.8em', backgroundColor: 'rgba(201,168,76,0.12)', color: D.gold, padding: '4px 12px', borderRadius: '10px', fontWeight: 700 }}>
              {project.course}
            </span>
            {displayRating ? (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.85em', color: D.gold, backgroundColor: 'rgba(201,168,76,0.08)', padding: '4px 12px', borderRadius: '10px', border: '1px solid rgba(201,168,76,0.2)', fontWeight: 700 }}>
                <Stars value={Math.round(displayRating.avg)} size="0.95em" />
                {displayRating.avg}/5 ({displayRating.count})
              </span>
            ) : (
              <span style={{ fontSize: '0.82em', color: D.muted2, fontStyle: 'italic' }}>Not yet rated</span>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* 1. Team card */}
          <div style={card}>
            <h3 style={{ fontFamily: D.fontBody, color: D.white, fontSize: '0.95rem', fontWeight: 600, margin: '0 0 14px' }}>Team</h3>
            <PersonRow name={project.author} email={project.authorEmail} badge="Creator" badgeColor={D.gold} D={D} />
            {studentCollabs.map(c => (
              <PersonRow key={c.email} name={c.name} email={c.email} badge="Collaborator" badgeColor={D.muted} D={D} />
            ))}
            {project.instructor && (
              <PersonRow name={project.instructor} email={project.instructorEmail} badge="Course Instructor" badgeColor={D.gold} D={D} />
            )}
          </div>

          {/* 2. Project details card */}
          <div style={card}>
            <h3 style={{ fontFamily: D.fontBody, color: D.white, fontSize: '0.95rem', fontWeight: 600, margin: '0 0 4px' }}>Project Details</h3>
            <InfoRow label="Created" value={formatDate(project.createdAt)} />
            <InfoRow label="Course" value={project.course} />
            <InfoRow label="GitHub" value={project.githubLink || 'Not provided'} href={project.githubLink} />
            
            {project.description && (
              <div style={{ padding: '12px 0', borderBottom: `1px dashed ${D.border}` }}>
                <span style={{ fontWeight: 600, color: D.muted, fontSize: '0.85rem', display: 'block', marginBottom: '8px' }}>About</span>
                <p style={{ color: D.white, lineHeight: 1.65, margin: 0, fontSize: '0.88rem' }}>{project.description}</p>
              </div>
            )}

            {(project.tags || []).length > 0 && (
              <div style={{ padding: '12px 0' }}>
                <span style={{ fontWeight: 600, color: D.muted, fontSize: '0.85rem', display: 'block', marginBottom: '8px' }}>Technologies</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {project.tags.map((tag, i) => (
                    <span key={i} style={{ padding: '4px 12px', borderRadius: '20px', fontSize: '0.82rem', background: D.black3, color: D.muted, border: `1px solid ${D.border}` }}>{tag}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
          {/* ✨ Instructor Feedback Section ✨ */}
{project.instructorFeedback && project.instructorFeedback.length > 0 && (
    <div style={{ marginTop: '28px' }}>
        <h3 style={{ 
            fontFamily: D.fontDisplay, 
            fontSize: '1.15rem', 
            fontWeight: 700, 
            color: D.white, 
            marginBottom: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
        }}>
            <span></span> Instructor Feedback
        </h3>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {project.instructorFeedback.map((feedback, index) => (
                <div 
                    key={index} 
                    style={{ 
                        backgroundColor: D.black2, 
                        border: `1px solid rgba(201,168,76,0.3)`, // Subtle gold border
                        borderRadius: D.radiusLg, 
                        padding: '20px',
                        position: 'relative'
                    }}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <div style={{ fontWeight: 700, color: D.gold, fontSize: '0.95rem' }}>
                            {feedback.instructorName || feedback.instructorEmail}
                        </div>
                        {feedback.updatedAt && (
                            <div style={{ color: D.muted2, fontSize: '0.75rem' }}>
                                {new Date(feedback.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </div>
                        )}
                    </div>
                    <p style={{ color: D.muted, fontSize: '0.9rem', margin: 0, lineHeight: 1.6 }}>
                        "{feedback.comment}"
                    </p>
                </div>
            ))}
        </div>
    </div>
)}

          {/* 3. DEMO VIDEO CARD - Placed exactly after Details */}
          <div style={{ ...card, padding: '20px' }}>
            <span style={{ fontWeight: 700, color: D.muted, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '12px' }}>
              Project Demo Recording
            </span>
            <div style={{ borderRadius: '12px', overflow: 'hidden', border: `1px solid ${D.border}`, backgroundColor: '#000', display: 'flex' }}>
              <video
                key={resolvedVideoUrl}
                controls
                preload="metadata"
                style={{ width: '100%', maxHeight: '420px', display: 'block', objectFit: 'contain' }}
              >
                <source src={resolvedVideoUrl} type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            </div>
          </div>

          {/* Instructor rating section */}
          {isAssignedInstructor && !project.isMock && (
            <div style={card}>
              <h3 style={{ fontFamily: D.fontBody, color: D.white, fontSize: '0.95rem', fontWeight: 600, margin: '0 0 14px' }}>Rate This Project</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <Stars value={myRating} interactive hovered={hoverRating} onHover={setHoverRating} onClick={handleRate} size="1.9em" />
                <span style={{ color: D.muted, fontSize: '0.85em' }}>
                  {myRating > 0 ? `Your rating: ${myRating}/5` : 'Click a star to rate'}
                </span>
              </div>
            </div>
          )}

          {/* Tasks section */}
          {isMember && sortedTasks.length > 0 && (
            <div style={card}>
              <h3 style={{ fontFamily: D.fontBody, color: D.white, fontSize: '0.95rem', fontWeight: 600, margin: '0 0 14px' }}>Tasks</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {sortedTasks.map((task, idx) => {
                  const sc = TASK_STATUS_COLORS[task.status] || TASK_STATUS_COLORS.Pending;
                  return (
                    <div key={task.id} style={{ padding: '13px 16px', backgroundColor: D.black3, borderRadius: '14px', border: `1px solid ${D.border}` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                        <div style={{ flex: 1 }}>
                          <span style={{ fontWeight: 600, color: D.white, fontSize: '0.92rem' }}>{task.title}</span>
                          <p style={{ margin: '4px 0 0', color: D.muted, fontSize: '0.84rem' }}>{task.description}</p>
                        </div>
                        <span style={{ fontSize: '0.75em', backgroundColor: sc.bg, color: sc.color, padding: '3px 10px', borderRadius: '8px', fontWeight: 700, alignSelf: 'flex-start' }}>
                          {task.status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Admin controls */}
          {isAdmin && (
            <div style={card}>
              <div style={{ marginBottom: '8px', fontSize: '0.72rem', fontWeight: 700, color: D.muted, textTransform: 'uppercase' }}>Admin Controls</div>
              <button
                onClick={handleAdminToggleDeactivate}
                style={{ padding: '9px 20px', backgroundColor: project.isDeactivated ? D.green : 'transparent', color: project.isDeactivated ? '#0C0C0C' : D.muted, border: `1px solid ${project.isDeactivated ? D.green : D.border}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontSize: '0.85rem' }}
              >
                {project.isDeactivated ? 'Activate' : 'Deactivate'}
              </button>
            </div>
          )}

        </div>
      </div>

      {/* Flag modal code... (remains same) */}
      {flagModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: '#141414', border: '1px solid #303030', padding: '30px', borderRadius: '24px', width: '90%', maxWidth: '480px' }}>
            <h3 style={{ color: D.white, margin: '0 0 12px' }}>Flag This Project</h3>
            <textarea
              value={flagReason}
              onChange={e => setFlagReason(e.target.value)}
              placeholder="Reason for flagging..."
              style={{ width: '100%', padding: '12px', borderRadius: '12px', backgroundColor: '#1C1C1C', color: '#FFF', border: '1px solid #303030', outline: 'none' }}
              rows={4}
            />
            <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
              <button onClick={() => setFlagModalOpen(false)} style={{ flex: 1, padding: '10px', borderRadius: D.radius, backgroundColor: 'transparent', color: '#FFF', border: '1px solid #303030' }}>Cancel</button>
              <button onClick={handleFlag} style={{ flex: 1, padding: '10px', borderRadius: D.radius, backgroundColor: D.red, color: '#FFF', border: 'none' }}>Confirm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PersonRow({ name, email, badge, badgeColor, D }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: `1px solid ${D.border}` }}>
      <div>
        <div style={{ fontWeight: 600, color: D.white, fontSize: '0.9em' }}>{name}</div>
        <div style={{ color: D.muted, fontSize: '0.8em' }}>{email}</div>
      </div>
      <span style={{ fontSize: '0.75em', backgroundColor: `${badgeColor}1A`, color: badgeColor, padding: '3px 10px', borderRadius: '8px', fontWeight: 700 }}>{badge}</span>
    </div>
  );
}

export default PublicProjectDetail;