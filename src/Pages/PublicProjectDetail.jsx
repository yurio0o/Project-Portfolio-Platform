import React, { useState, useEffect } from 'react';
import { toggleSaveProject, isProjectSaved, toggleSavePortfolio, isPortfolioSaved } from '../utils/savedItems';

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

  // ✅ Only ONE declaration for each
  const [isProjectBookmarked, setIsProjectBookmarked] = useState(false);
  const [isPortfolioBookmarked, setIsPortfolioBookmarked] = useState(false);

  const D = getTheme(lightMode);
    useEffect(() => {
    if (initialProject.isMock) {
      setProject(initialProject);
      setIsProjectBookmarked(user ? isProjectSaved(user.email, initialProject.id, initialProject.authorEmail) : false);
      setIsPortfolioBookmarked(user ? isPortfolioSaved(user.email, initialProject.authorEmail) : false);
      return;
    }

    // Re-read from localStorage to check current visibility
    const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const owner = allUsers.find(u => u.email === initialProject.authorEmail);
    const p = owner?.projects?.find(proj => proj.id === initialProject.id);
    const isAdmin = user?.role === 'Administrator';

    if (!p || p.visibility !== 'public' || ((p.flagged || p.isDeactivated) && !isAdmin)) {
      setIsUnavailable(true);
      setTimeout(() => onBack(), 3000);
      return;
    }

    const ratings = p.ratings || [];
    const avgRating = ratings.length
      ? Math.round((ratings.reduce((s, r) => s + r.stars, 0) / ratings.length) * 10) / 10
      : null;
    const instructorCollab = (p.collaborators || []).find(c => c.role === 'Course Instructor');
    const tags = p.programmingLanguages ? p.programmingLanguages.split(',').map(l => l.trim()).filter(Boolean) : [];

    const rebuilt = {
      ...p,
      author: initialProject.author,
      authorEmail: initialProject.authorEmail,
      authorAvatar: initialProject.authorAvatar || null,
      instructor: instructorCollab?.name || null,
      instructorEmail: instructorCollab?.email || null,
      collaborators: p.collaborators || [],
      ratings,
      avgRating,
      ratingCount: ratings.length,
      tags,
      isMock: false,
    };
    setProject(rebuilt);

    // Initialize Bookmark States
    setIsProjectBookmarked(user ? isProjectSaved(user.email, rebuilt.id, rebuilt.authorEmail) : false);
    setIsPortfolioBookmarked(user ? isPortfolioSaved(user.email, rebuilt.authorEmail) : false);

    if (user?.role === 'Course Instructor') {
      const mine = ratings.find(r => r.instructorEmail === user.email);
      if (mine) setMyRating(mine.stars);
    }
  }, [initialProject, user, onBack]);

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
    const myName = getUserName(user.email);
    const ratings = (project.ratings || []).filter(r => r.instructorEmail !== user.email);
    ratings.push({ instructorEmail: user.email, instructorName: myName, stars, updatedAt: new Date().toISOString() });
    const avgRating = Math.round((ratings.reduce((s, r) => s + r.stars, 0) / ratings.length) * 10) / 10;
    const updated = { ...project, ratings, avgRating, ratingCount: ratings.length };
    persist(updated);
    setProject(updated);
    setMyRating(stars);
    showSuccess('Rating saved.');
  };

  const saveFeedback = (comment) => {
    const myName = getUserName(user.email);
    let feedback = (project.instructorFeedback || []).filter(f => f.instructorEmail !== user.email);
    if (comment.trim()) feedback.push({ instructorEmail: user.email, instructorName: myName, comment: comment.trim(), updatedAt: new Date().toISOString() });
    const updated = { ...project, instructorFeedback: feedback };
    persist(updated);
    setProject(updated);
    setEditingFeedback(false);
    setFeedbackDraft('');
    showSuccess(comment.trim() ? 'Feedback saved.' : 'Feedback removed.');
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
    showSuccess('Project flagged and deactivated.' + (!project.isMock ? ' Student has been notified.' : ''));
  };

  const handleAdminToggleDeactivate = () => {
    const next = !project.isDeactivated;
    const updated = { ...project, isDeactivated: next };
    if (!project.isMock) persist(updated);
    setProject(updated);
    showSuccess(next ? 'Project deactivated.' : 'Project activated.');
  };

  const toggleFavorite = () => {
    const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const updated = allUsers.map(u => {
      if (u.email !== user.email) return u;
      const favs = u.favorites || [];
      const next = favs.includes(project.authorEmail)
        ? favs.filter(e => e !== project.authorEmail)
        : [...favs, project.authorEmail];
      setIsFav(next.includes(project.authorEmail));
      return { ...u, favorites: next };
    });
    localStorage.setItem('guc_users', JSON.stringify(updated));
    showSuccess('Favorites updated.');
  };

  // ── Unavailable state ──
  if (isUnavailable) {
    return (
      <div style={{ backgroundColor: D.black, minHeight: '100vh', fontFamily: D.fontBody, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ maxWidth: '500px', width: '90%', backgroundColor: D.black2, borderRadius: D.radiusLg, border: `1px solid ${D.border}`, padding: '48px', textAlign: 'center' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '16px' }}>🔒</div>
          <h2 style={{ color: D.white, fontFamily: D.fontBody, margin: '0 0 10px', fontWeight: 700 }}>Project No Longer Available</h2>
          <p style={{ color: D.muted, margin: '0 0 28px', lineHeight: 1.5 }}>This project has been made private or removed. Redirecting you back to search…</p>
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

  // ── Role checks ──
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

  return (
    <div style={{ backgroundColor: D.black, minHeight: '100vh', fontFamily: D.fontBody, color: D.white }}>
      <div style={{ maxWidth: '820px', margin: '0 auto', padding: '48px 28px' }}>

        {/* Back button (in-app navigation — req 46 + shared requirement) */}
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
            Back to Project Search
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
          <h1 style={{ fontFamily: D.fontBody, fontSize: '1.9rem', fontWeight: 700, color: D.white, margin: '0 0 14px', lineHeight: 1.2 }}>
            {project.title}
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.8em', backgroundColor: 'rgba(201,168,76,0.12)', color: D.gold, padding: '4px 12px', borderRadius: '10px', fontWeight: 700 }}>
              {project.course}
            </span>
            {displayRating ? (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.85em', color: D.gold, backgroundColor: 'rgba(201,168,76,0.08)', padding: '4px 12px', borderRadius: '10px', border: '1px solid rgba(201,168,76,0.2)', fontWeight: 700 }}>
                <Stars value={Math.round(displayRating.avg)} size="0.95em" />
                {displayRating.avg}/5 ({displayRating.count} {displayRating.count === 1 ? 'rating' : 'ratings'})
              </span>
            ) : (
              <span style={{ fontSize: '0.82em', color: D.muted2, fontStyle: 'italic' }}>Not yet rated</span>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* Team card — always visible */}
          <div style={card}>
            <h3 style={{ fontFamily: D.fontBody, color: D.white, fontSize: '0.95rem', fontWeight: 600, margin: '0 0 14px' }}>Team</h3>
            <PersonRow name={project.author} email={project.authorEmail} badge="Creator" badgeColor={D.gold} D={D} />
            {studentCollabs.map(c => (
              <PersonRow key={c.email} name={c.name} email={c.email} badge="Collaborator" badgeColor={D.muted} D={D} />
            ))}
            {project.instructor && (
              <PersonRow name={project.instructor} email={project.instructorEmail} badge="Course Instructor" badgeColor={D.gold} D={D} />
            )}
            {!project.instructor && studentCollabs.length === 0 && (
              <p style={{ margin: '8px 0 0', color: D.muted2, fontSize: '0.85rem', fontStyle: 'italic' }}>No additional team members.</p>
            )}
          </div>

          {/* Project details card — always visible */}
          <div style={card}>
            <h3 style={{ fontFamily: D.fontBody, color: D.white, fontSize: '0.95rem', fontWeight: 600, margin: '0 0 4px' }}>Project Details</h3>
            <InfoRow label="Created" value={formatDate(project.createdAt)} />
            <InfoRow label="Course" value={project.course} />
            <InfoRow label="Instructor" value={project.instructor || 'Not assigned'} />
            <InfoRow label="Languages" value={project.programmingLanguages || 'Not specified'} />
            {project.githubLink
              ? <InfoRow label="GitHub Repository" value={project.githubLink} href={project.githubLink} />
              : <InfoRow label="GitHub Repository" value="Not provided" />
            }
            {project.demoVideoLink
              ? <InfoRow label="Demo Video" value="Watch Demo" href={project.demoVideoLink} />
              : <InfoRow label="Demo Video" value="Not provided" />
            }
          </div>

          {/* Description + tags — always visible */}
          <div style={card}>
            <h3 style={{ fontFamily: D.fontBody, color: D.white, fontSize: '0.95rem', fontWeight: 600, margin: '0 0 12px' }}>About This Project</h3>
            <p style={{ color: D.muted, lineHeight: 1.65, margin: 0, fontSize: '0.95rem' }}>
              {project.description || 'No description provided.'}
            </p>
            {(project.tags || []).length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '16px' }}>
                {project.tags.map((tag, i) => (
                  <span key={i} style={{ padding: '5px 13px', borderRadius: '20px', fontSize: '0.83rem', background: D.black3, color: D.muted, border: `1px solid ${D.border}` }}>{tag}</span>
                ))}
              </div>
            )}
          </div>

          {/* Instructor rating — assigned instructor on real projects only */}
          {isAssignedInstructor && !project.isMock && (
            <div style={card}>
              <h3 style={{ fontFamily: D.fontBody, color: D.white, fontSize: '0.95rem', fontWeight: 600, margin: '0 0 14px' }}>Rate This Project</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <Stars value={myRating} interactive hovered={hoverRating} onHover={setHoverRating} onClick={handleRate} size="1.9em" />
                <span style={{ color: D.muted, fontSize: '0.85em' }}>
                  {myRating > 0 ? `Your rating: ${myRating}/5` : 'Click a star to rate'}
                </span>
              </div>
              {displayRating && displayRating.count > 1 && (
                <div style={{ marginTop: '8px', color: D.muted2, fontSize: '0.8em' }}>
                  Average across {displayRating.count} instructors: {displayRating.avg}/5
                </div>
              )}
            </div>
          )}

          {/* Instructor feedback controls — assigned instructor on real projects only */}
          {isAssignedInstructor && !project.isMock && (
            <div style={card}>
              <h3 style={{ fontFamily: D.fontBody, color: D.white, fontSize: '0.95rem', fontWeight: 600, margin: '0 0 12px' }}>Your Feedback</h3>
              {editingFeedback ? (
                <div>
                  <textarea
                    value={feedbackDraft}
                    onChange={e => setFeedbackDraft(e.target.value)}
                    rows={4}
                    placeholder="Write your feedback on this project…"
                    autoFocus
                    style={{ width: '100%', padding: '10px', borderRadius: '12px', border: `1px solid ${D.border}`, backgroundColor: D.black3, fontFamily: D.fontBody, fontSize: '0.88rem', color: D.white, resize: 'vertical', boxSizing: 'border-box', outline: 'none' }}
                  />
                  <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                    <button onClick={() => saveFeedback(feedbackDraft)} style={{ padding: '7px 16px', backgroundColor: D.gold, color: '#0C0C0C', border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.84rem' }}>Save</button>
                    {myProjFeedback && (
                      <button onClick={() => saveFeedback('')} style={{ padding: '7px 14px', backgroundColor: 'transparent', color: D.red, border: `1px solid rgba(${lightMode ? '153,27,27' : '217,79,79'},0.4)`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.84rem' }}>Remove</button>
                    )}
                    <button onClick={() => { setEditingFeedback(false); setFeedbackDraft(''); }} style={{ padding: '7px 12px', backgroundColor: 'transparent', color: D.muted, border: `1px solid ${D.border}`, borderRadius: D.radius, cursor: 'pointer', fontFamily: D.fontBody, fontSize: '0.84rem' }}>Cancel</button>
                  </div>
                </div>
              ) : myProjFeedback ? (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                  <p style={{ margin: 0, color: D.muted, fontSize: '0.9rem', lineHeight: 1.55, flex: 1, whiteSpace: 'pre-wrap' }}>{myProjFeedback.comment}</p>
                  <button
                    onClick={() => { setFeedbackDraft(myProjFeedback.comment); setEditingFeedback(true); }}
                    style={{ flexShrink: 0, padding: '5px 12px', backgroundColor: 'transparent', color: D.gold, border: '1px solid rgba(201,168,76,0.35)', borderRadius: '8px', cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.8rem' }}
                  >Edit</button>
                </div>
              ) : (
                <button onClick={() => { setFeedbackDraft(''); setEditingFeedback(true); }} style={{ padding: '8px 18px', backgroundColor: 'transparent', color: D.gold, border: '1px solid rgba(201,168,76,0.35)', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.84rem' }}>
                  + Add Feedback
                </button>
              )}
            </div>
          )}

          {/* Tasks — visible to project members (read-only in this context) */}
          {isMember && sortedTasks.length > 0 && (
            <div style={card}>
              <h3 style={{ fontFamily: D.fontBody, color: D.white, fontSize: '0.95rem', fontWeight: 600, margin: '0 0 14px' }}>Tasks</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {sortedTasks.map((task, idx) => {
                  const sc = TASK_STATUS_COLORS[task.status] || TASK_STATUS_COLORS.Pending;
                  return (
                    <div key={task.id} style={{ padding: '13px 16px', backgroundColor: D.black3, borderRadius: '14px', border: `1px solid ${D.border}` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px' }}>
                            <span style={{ fontSize: '0.7em', color: D.muted2, fontWeight: 700 }}>#{idx + 1}</span>
                            <span style={{ fontWeight: 600, color: D.white, fontSize: '0.92rem' }}>{task.title}</span>
                          </div>
                          <p style={{ margin: 0, color: D.muted, fontSize: '0.84rem', lineHeight: 1.45 }}>{task.description}</p>
                          {task.deadline && (
                            <div style={{ marginTop: '5px', color: D.muted2, fontSize: '0.78rem' }}>📅 {task.deadline}</div>
                          )}
                        </div>
                        <span style={{ fontSize: '0.75em', backgroundColor: sc.bg, color: sc.color, padding: '3px 10px', borderRadius: '8px', fontWeight: 700, flexShrink: 0 }}>
                          {task.status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Instructor feedback — visible to project members */}
          {isMember && (project.instructorFeedback || []).length > 0 && (
            <div style={card}>
              <h3 style={{ fontFamily: D.fontBody, color: D.white, fontSize: '0.95rem', fontWeight: 600, margin: '0 0 12px' }}>Instructor Feedback</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {(project.instructorFeedback || []).map(fb => (
                  <div key={fb.instructorEmail} style={{ padding: '12px 14px', backgroundColor: D.black3, borderRadius: '12px', border: '1px solid rgba(201,168,76,0.2)' }}>
                    <div style={{ fontWeight: 700, color: D.gold, fontSize: '0.82em', marginBottom: '6px' }}>{fb.instructorName}</div>
                    <p style={{ margin: 0, color: D.muted, fontSize: '0.88em', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{fb.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Employer save to favorites */}
          {/* Save project + portfolio — students and employers */}
{(user?.role === 'Student' || user?.role === 'Employer') && (
    <div style={{ ...card, display: 'flex', gap: '12px' }}>
        <button
            onClick={() => {
                const result = toggleSaveProject(user.email, project);
                setIsProjectBookmarked(result);
            }}
            style={{ flex: 1, padding: '11px', backgroundColor: isProjectBookmarked ? 'rgba(201,168,76,0.1)' : 'transparent', color: isProjectBookmarked ? D.gold : D.muted, border: `1px solid ${isProjectBookmarked ? D.gold : D.border}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.88rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', transition: 'all 0.15s' }}
        >
            <svg width="16" height="16" viewBox="0 0 24 24" fill={isProjectBookmarked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
            </svg>
            {isProjectBookmarked ? 'Project Saved' : 'Save Project'}
        </button>
        <button
            onClick={() => {
                const ownerName = project.author || project.authorEmail;
                const result = toggleSavePortfolio(user.email, project.authorEmail, ownerName);
                setIsPortfolioBookmarked(result);
            }}
            style={{ flex: 1, padding: '11px', backgroundColor: isPortfolioBookmarked ? 'rgba(201,168,76,0.1)' : 'transparent', color: isPortfolioBookmarked ? D.gold : D.muted, border: `1px solid ${isPortfolioBookmarked ? D.gold : D.border}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.88rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', transition: 'all 0.15s' }}
        >
            <svg width="16" height="16" viewBox="0 0 24 24" fill={isPortfolioBookmarked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
            </svg>
            {isPortfolioBookmarked ? 'Portfolio Saved' : 'Save Portfolio'}
        </button>
    </div>
)}

          {/* Flagged status banner */}
          {project.flagged && (
            <div style={{ ...card, border: `1px solid rgba(217,79,79,0.4)`, backgroundColor: 'rgba(217,79,79,0.06)' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                <span style={{ fontSize: '1.3rem', flexShrink: 0 }}>🚩</span>
                <div>
                  <div style={{ fontWeight: 700, color: D.red, marginBottom: '4px', fontSize: '0.95rem' }}>Project Flagged</div>
                  <div style={{ color: D.muted, fontSize: '0.85rem', marginBottom: '6px' }}>
                    Flagged by {project.flaggedByName || project.flaggedBy}
                  </div>
                  <div style={{ backgroundColor: 'rgba(217,79,79,0.08)', borderRadius: '8px', padding: '8px 12px', fontSize: '0.85rem', color: D.muted, lineHeight: 1.5 }}>
                    <strong style={{ color: D.red }}>Reason:</strong> {project.flagReason}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Flag button — assigned instructor or admin, non-mock, not already flagged */}
          {canFlag && (
            <div style={card}>
              <button
                onClick={() => setFlagModalOpen(true)}
                style={{ width: '100%', padding: '11px', backgroundColor: 'transparent', color: D.red, border: `1px solid rgba(217,79,79,0.4)`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.88rem', transition: 'all 0.15s' }}
                onMouseEnter={e => { e.currentTarget.style.backgroundColor = 'rgba(217,79,79,0.08)'; }}
                onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'transparent'; }}
              >
                🚩 Flag This Project
              </button>
            </div>
          )}

          {/* Admin deactivate toggle — req 64, silent */}
          {isAdmin &&  (
            <div style={card}>
              <div style={{ marginBottom: '8px', fontSize: '0.72rem', fontWeight: 700, color: D.muted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Admin Controls</div>
              <button
                onClick={handleAdminToggleDeactivate}
                style={{ padding: '9px 20px', backgroundColor: project.isDeactivated ? D.green : 'transparent', color: project.isDeactivated ? '#0C0C0C' : D.muted, border: `1px solid ${project.isDeactivated ? D.green : D.border}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.85rem', transition: 'all 0.15s' }}
              >
                {project.isDeactivated ? 'Activate Project' : 'Deactivate Project'}
              </button>
              <span style={{ marginLeft: '10px', fontSize: '0.78rem', color: D.muted2, fontStyle: 'italic' }}>Silent — no student notification</span>
            </div>
          )}

        </div>
      </div>

      {/* Flag modal */}
      {flagModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: '#141414', border: '1px solid #303030', borderTop: '3px solid #D94F4F', padding: '30px', borderRadius: '24px', width: '90%', maxWidth: '480px', boxShadow: '0 20px 60px rgba(0,0,0,0.5)', boxSizing: 'border-box' }}>
            <h3 style={{ margin: '0 0 6px', fontFamily: D.fontBody, color: D.white, fontWeight: 700 }}>Flag This Project</h3>
            <p style={{ margin: '0 0 18px', color: D.muted, fontSize: '0.85rem', lineHeight: 1.5 }}>
              The project will be automatically deactivated and the student will be notified with the reason.
            </p>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.72rem', fontWeight: 700, color: D.muted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Flag Reason *
            </label>
            <textarea
              value={flagReason}
              onChange={e => { setFlagReason(e.target.value); setFlagError(''); }}
              rows={4}
              placeholder="Explain why this project is being flagged…"
              style={{ width: '100%', padding: '10px 12px', borderRadius: '12px', border: `1px solid ${flagError ? '#D94F4F' : '#303030'}`, backgroundColor: '#1C1C1C', fontFamily: D.fontBody, fontSize: '0.88rem', color: D.white, resize: 'vertical', boxSizing: 'border-box', outline: 'none' }}
            />
            {flagError && (
              <div style={{ color: D.red, fontSize: '0.82rem', marginTop: '6px', fontWeight: 600 }}>{flagError}</div>
            )}
            <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
              <button
                onClick={() => { setFlagModalOpen(false); setFlagReason(''); setFlagError(''); }}
                style={{ flex: 1, padding: '11px', backgroundColor: 'transparent', color: D.white, border: '1px solid #303030', borderRadius: D.radius, cursor: 'pointer', fontWeight: 600, fontFamily: D.fontBody, fontSize: '0.88rem' }}
              >
                Cancel
              </button>
              <button
                onClick={handleFlag}
                style={{ flex: 1, padding: '11px', backgroundColor: D.red, color: D.white, border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.88rem' }}
              >
                Confirm Flag
              </button>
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
