import React, { useState, useEffect } from 'react';

const STATUS_COLORS = {
    Pending:   { bg: 'rgba(107,114,128,0.12)', color: '#374151' },
    Postponed: { bg: 'rgba(217,119,6,0.12)',   color: '#d97706' },
    Completed: { bg: 'rgba(16,185,129,0.12)',  color: '#10B981' },
};

const INV_STATUS_COLORS = {
    Accepted: { bg: 'rgba(16,185,129,0.12)',  color: '#10B981' },
    Rejected: { bg: 'rgba(220,53,69,0.12)',   color: '#dc3545' },
    Pending:  { bg: 'rgba(217,119,6,0.12)',   color: '#d97706' },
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
                        fontSize: size,
                        cursor: interactive ? 'pointer' : 'default',
                        color: (interactive ? (hovered || value) : value) >= star ? '#f59e0b' : '#d1d5db',
                        lineHeight: 1,
                        userSelect: 'none',
                    }}
                >★</span>
            ))}
        </span>
    );
}

function FeedbackBox({ label, value, isEditing, draft, setDraft, onEdit, onSave, onRemove, canEdit, placeholder = 'No feedback yet.' }) {
    return (
        <div style={{ marginTop: '12px' }}>
            {label && <div style={{ fontWeight: 'bold', color: '#444', fontSize: '0.88em', marginBottom: '6px' }}>{label}</div>}
            {isEditing ? (
                <div>
                    <textarea
                        value={draft}
                        onChange={e => setDraft(e.target.value)}
                        rows={3}
                        placeholder="Type your feedback…"
                        style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #c7d2fe', backgroundColor: '#f8faff', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.88em', color: '#333', resize: 'vertical', boxSizing: 'border-box' }}
                        autoFocus
                    />
                    <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                        <button onClick={() => onSave(draft)} style={{ padding: '6px 14px', backgroundColor: '#0056b3', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.82em' }}>Save</button>
                        <button onClick={() => onSave('')} style={{ padding: '6px 14px', backgroundColor: 'transparent', color: '#dc3545', border: '1px solid #dc3545', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.82em' }}>Remove</button>
                        <button onClick={onRemove} style={{ padding: '6px 12px', backgroundColor: 'transparent', color: '#888', border: '1px solid #ddd', borderRadius: '6px', cursor: 'pointer', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.82em' }}>Cancel</button>
                    </div>
                </div>
            ) : value ? (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                    <p style={{ margin: 0, color: '#374151', fontSize: '0.88em', lineHeight: '1.5', flex: 1, whiteSpace: 'pre-wrap' }}>{value}</p>
                    {canEdit && (
                        <button onClick={onEdit} style={{ flexShrink: 0, padding: '4px 10px', backgroundColor: 'transparent', color: '#6366f1', border: '1px solid #c7d2fe', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.78em' }}>Edit</button>
                    )}
                </div>
            ) : (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: '#aaa', fontSize: '0.85em', fontStyle: 'italic' }}>{placeholder}</span>
                    {canEdit && (
                        <button onClick={onEdit} style={{ padding: '4px 10px', backgroundColor: 'transparent', color: '#6366f1', border: '1px solid #c7d2fe', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.78em' }}>Add Feedback</button>
                    )}
                </div>
            )}
        </div>
    );
}

function ProjectDetail({ projectId, ownerEmail, user, onBack }) {
    const [project, setProject]         = useState(null);
    const [activeTab, setActiveTab]     = useState('overview');
    const [successMsg, setSuccessMsg]   = useState('');

    // Team tab
    const [searchQuery, setSearchQuery]     = useState('');
    const [searchResults, setSearchResults] = useState([]);

    // Task tab
    const [isTaskFormOpen, setIsTaskFormOpen]     = useState(false);
    const [editingTask, setEditingTask]           = useState(null);
    const [taskForm, setTaskForm]                 = useState({ title: '', description: '', assignedTo: '', status: 'Pending', deadline: '' });
    const [taskFormError, setTaskFormError]       = useState('');
    const [confirmDeleteTaskId, setConfirmDeleteTaskId] = useState(null);

    // ── Phase 7 state ────────────────────────────────────────────────
    // Rating
    const [myRating, setMyRating]     = useState(0);
    const [hoverRating, setHoverRating] = useState(0);

    // Project-level feedback
    const [editingProjFeedback, setEditingProjFeedback] = useState(false);
    const [projFeedbackDraft, setProjFeedbackDraft]     = useState('');

    // Per-task feedback
    const [editingTaskFeedback, setEditingTaskFeedback] = useState(null); // taskId
    const [taskFeedbackDraft, setTaskFeedbackDraft]     = useState('');

    // Per-draft feedback
    const [editingDraftFeedback, setEditingDraftFeedback] = useState(null); // draftId
    const [draftFeedbackDraft, setDraftFeedbackDraft]     = useState('');

    const accentColor = '#0056b3';

    useEffect(() => { loadProject(); }, [projectId, ownerEmail]);

    const loadProject = () => {
        const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const owner    = allUsers.find(u => u.email === ownerEmail);
        const p        = owner?.projects?.find(p => p.id === projectId);
        if (!p) return;

        const normalised = {
            ...p,
            collaborators:    p.collaborators    || [],
            invitations:      p.invitations      || [],
            tasks:            [...(p.tasks       || [])].sort((a, b) => (a.order || 0) - (b.order || 0)),
            ratings:          p.ratings          || [],
            instructorFeedback: p.instructorFeedback || [],
            thesisDrafts:     p.thesisDrafts     || [],
        };
        setProject(normalised);

        if (user?.role === 'Course Instructor') {
            const mine = (p.ratings || []).find(r => r.instructorEmail === user.email);
            if (mine) setMyRating(mine.stars);
        }
    };

    const saveProject = (updated) => {
        const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const saved = allUsers.map(u => {
            if (u.email !== ownerEmail) return u;
            return { ...u, projects: u.projects.map(p => p.id === projectId ? updated : p) };
        });
        localStorage.setItem('guc_users', JSON.stringify(saved));
        setProject({ ...updated, tasks: [...(updated.tasks || [])].sort((a, b) => (a.order || 0) - (b.order || 0)) });
    };

    // ── Notification helpers ─────────────────────────────────────────
    const pushOldNotif = (toEmail, message) => {
        const notifs = JSON.parse(localStorage.getItem('guc_notifications')) || [];
        notifs.push({ id: Date.now() + Math.random(), toEmail, message, projectId, read: false, createdAt: new Date().toISOString() });
        localStorage.setItem('guc_notifications', JSON.stringify(notifs));
    };

    const pushUserNotif = (toEmail, message, type = 'feedback') => {
        const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        // Check if notifications are disabled for this user (Phase 8 compatibility)
        const target = allUsers.find(u => u.email === toEmail);
        if (target?.notificationsDisabled) return;
        const updated = allUsers.map(u => {
            if (u.email !== toEmail) return u;
            const notif = { id: Date.now() + Math.random(), message, type, date: new Date().toISOString(), isRead: false };
            return { ...u, notifications: [...(u.notifications || []), notif] };
        });
        localStorage.setItem('guc_users', JSON.stringify(updated));
    };

    const notifyFeedback = (toEmails, message) => {
        const unique = [...new Set(toEmails.filter(Boolean))];
        unique.forEach(email => {
            pushOldNotif(email, message);
            pushUserNotif(email, message, 'feedback');
        });
    };

    const showSuccess = (msg) => { setSuccessMsg(msg); setTimeout(() => setSuccessMsg(''), 3000); };

    const getUserName = (email) => {
        const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const u = allUsers.find(u => u.email === email);
        if (!u) return email;
        if (u.firstName && u.lastName) {
            const base = `${u.firstName} ${u.lastName}`;
            return u.role === 'Course Instructor' ? `Dr. ${base}` : base;
        }
        return email;
    };

    if (!project) return <div style={{ padding: '40px', textAlign: 'center', color: '#999', fontFamily: "'Space Grotesk', sans-serif" }}>Loading project…</div>;

    const isBachelor       = project.course === 'Bachelor Project';
    const isCreator        = user?.email === ownerEmail;
    const isCollaborator   = !isCreator && (project.collaborators || []).some(c => c.email === user?.email && c.role === 'Collaborator');
    const isAssignedInstructor = user?.role === 'Course Instructor' && (project.collaborators || []).some(c => c.email === user?.email && c.role === 'Course Instructor');
    const isMember         = isCreator || isCollaborator || isAssignedInstructor;
    const studentCollabs   = (project.collaborators || []).filter(c => c.role === 'Collaborator');
    const myInstructorName = user ? getUserName(user.email) : '';

    // Determine tabs
    const tabs = ['overview', 'team', 'tasks'];
    if (isBachelor && isMember) tabs.push('drafts');

    // ── Rating helpers ───────────────────────────────────────────────
    const getDisplayRating = () => {
        const ratings = project.ratings || [];
        if (ratings.length === 0) return null;
        const avg = ratings.reduce((s, r) => s + r.stars, 0) / ratings.length;
        return { avg: Math.round(avg * 10) / 10, count: ratings.length };
    };

    const handleRate = (stars) => {
        const ratings = (project.ratings || []).filter(r => r.instructorEmail !== user.email);
        ratings.push({ instructorEmail: user.email, instructorName: myInstructorName, stars, updatedAt: new Date().toISOString() });
        saveProject({ ...project, ratings });
        setMyRating(stars);
        notifyFeedback([ownerEmail], `${myInstructorName} rated "${project.title}" ${stars}/5 stars.`);
        showSuccess('Rating saved.');
    };

    // ── Project-level feedback helpers ───────────────────────────────
    const getMyProjFeedback = () => (project.instructorFeedback || []).find(f => f.instructorEmail === user?.email);

    const saveProjFeedback = (comment) => {
        let feedback = (project.instructorFeedback || []).filter(f => f.instructorEmail !== user.email);
        if (comment.trim()) feedback.push({ instructorEmail: user.email, instructorName: myInstructorName, comment: comment.trim(), updatedAt: new Date().toISOString() });
        saveProject({ ...project, instructorFeedback: feedback });
        setEditingProjFeedback(false);
        setProjFeedbackDraft('');
        if (comment.trim()) {
            notifyFeedback([ownerEmail], `${myInstructorName} left overall feedback on "${project.title}".`);
            showSuccess('Feedback saved.');
        } else {
            notifyFeedback([ownerEmail], `${myInstructorName} removed overall feedback on "${project.title}".`);
            showSuccess('Feedback removed.');
        }
    };

    // ── Task feedback helpers ────────────────────────────────────────
    const getMyTaskComment = (task) => (task.instructorComments || []).find(c => c.instructorEmail === user?.email);

    const saveTaskComment = (taskId, comment) => {
        const task = project.tasks.find(t => t.id === taskId);
        const tasks = project.tasks.map(t => {
            if (t.id !== taskId) return t;
            let comments = (t.instructorComments || []).filter(c => c.instructorEmail !== user.email);
            if (comment.trim()) comments.push({ instructorEmail: user.email, instructorName: myInstructorName, comment: comment.trim(), updatedAt: new Date().toISOString() });
            return { ...t, instructorComments: comments };
        });
        saveProject({ ...project, tasks });
        setEditingTaskFeedback(null);
        setTaskFeedbackDraft('');
        const taskTitle = task?.title || 'a task';
        const recipients = [ownerEmail];
        if (task?.assignedTo && task.assignedTo !== ownerEmail) recipients.push(task.assignedTo);
        if (comment.trim()) {
            notifyFeedback(recipients, `${myInstructorName} left feedback on task "${taskTitle}" in "${project.title}".`);
            showSuccess('Feedback saved.');
        } else {
            notifyFeedback(recipients, `${myInstructorName} removed feedback on task "${taskTitle}" in "${project.title}".`);
            showSuccess('Feedback removed.');
        }
    };

    // ── Draft feedback helpers ───────────────────────────────────────
    const getMyDraftComment = (draft) => (draft.instructorComments || []).find(c => c.instructorEmail === user?.email);

    const saveDraftComment = (draftId, comment) => {
        const draft = (project.thesisDrafts || []).find(d => d.id === draftId);
        const thesisDrafts = (project.thesisDrafts || []).map(d => {
            if (d.id !== draftId) return d;
            let comments = (d.instructorComments || []).filter(c => c.instructorEmail !== user.email);
            if (comment.trim()) comments.push({ instructorEmail: user.email, instructorName: myInstructorName, comment: comment.trim(), updatedAt: new Date().toISOString() });
            return { ...d, instructorComments: comments };
        });
        saveProject({ ...project, thesisDrafts });
        setEditingDraftFeedback(null);
        setDraftFeedbackDraft('');
        if (comment.trim()) {
            notifyFeedback([ownerEmail], `${myInstructorName} left feedback on draft "${draft?.name || 'a draft'}" in "${project.title}".`);
            showSuccess('Feedback saved.');
        } else {
            notifyFeedback([ownerEmail], `${myInstructorName} removed feedback on a draft in "${project.title}".`);
            showSuccess('Feedback removed.');
        }
    };

    // ── Invite helpers ───────────────────────────────────────────────
    const handleSearch = (q) => {
        setSearchQuery(q);
        if (!q.trim()) { setSearchResults([]); return; }
        const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const lower = q.toLowerCase();
        const results = allUsers.filter(u => {
            if (u.email === user?.email) return false;
            if (!['Student', 'Course Instructor'].includes(u.role)) return false;
            if (isBachelor && u.role === 'Student') return false;
            if (u.role === 'Course Instructor') {
                const linked = u.profileData?.linkedCourses || [];
                if (!linked.includes(project.course)) return false;
            }
            const fullName = `${u.firstName || ''} ${u.lastName || ''}`.toLowerCase();
            return u.email.toLowerCase().includes(lower) || fullName.includes(lower);
        });
        setSearchResults(results);
    };

    const getInviteStatus = (email) => {
        if ((project.collaborators || []).some(c => c.email === email)) return 'added';
        const inv = (project.invitations || []).find(i => i.toEmail === email && i.status === 'Pending');
        return inv ? 'pending' : null;
    };

    const handleSendInvite = (target) => {
        const creatorName = getUserName(user?.email);
        const targetName  = target.firstName && target.lastName ? `${target.firstName} ${target.lastName}` : target.email;
        const role = target.role === 'Course Instructor' ? 'Course Instructor' : 'Collaborator';
        const updated = { ...project, invitations: [...project.invitations, { id: Date.now(), toEmail: target.email, toName: targetName, toRole: role, status: 'Pending' }] };
        saveProject(updated);
        pushOldNotif(target.email, `You have been invited to join "${project.title}" by ${creatorName}.`);
        setSearchQuery(''); setSearchResults([]);
        showSuccess(`Invitation sent to ${targetName}.`);
    };

    const handleCancelInvite = (toEmail) => {
        saveProject({ ...project, invitations: project.invitations.filter(i => !(i.toEmail === toEmail && i.status === 'Pending')) });
        showSuccess('Invitation cancelled.');
    };

    const handleRemoveCollaborator = (email) => {
        const collab = project.collaborators.find(c => c.email === email);
        saveProject({ ...project, collaborators: project.collaborators.filter(c => c.email !== email) });
        pushOldNotif(email, `You have been removed from "${project.title}" by ${getUserName(user?.email)}.`);
        showSuccess(`${collab?.name || email} removed.`);
    };

    // ── Task CRUD ────────────────────────────────────────────────────
    const openCreateTask = () => { setTaskForm({ title: '', description: '', assignedTo: '', status: 'Pending', deadline: '' }); setEditingTask(null); setIsTaskFormOpen(true); setTaskFormError(''); };
    const openEditTask   = (t)  => { setTaskForm({ title: t.title, description: t.description, assignedTo: t.assignedTo || '', status: t.status, deadline: t.deadline }); setEditingTask(t); setIsTaskFormOpen(true); setTaskFormError(''); };

    const handleTaskSubmit = () => {
        if (!taskForm.title.trim())       { setTaskFormError('Task title is required.');  return; }
        if (!taskForm.description.trim()) { setTaskFormError('Description is required.'); return; }
        if (!taskForm.deadline)           { setTaskFormError('Deadline is required.');    return; }
        const tasks = project.tasks || [];
        let updated;
        if (editingTask) {
            updated = tasks.map(t => t.id === editingTask.id ? { ...t, ...taskForm } : t);
        } else {
            const maxOrder = tasks.length ? Math.max(...tasks.map(t => t.order || 0)) : 0;
            updated = [...tasks, { ...taskForm, id: Date.now(), order: maxOrder + 1, instructorComments: [] }];
        }
        saveProject({ ...project, tasks: updated });
        setIsTaskFormOpen(false); setEditingTask(null);
        showSuccess(editingTask ? 'Task updated.' : 'Task created.');
    };

    const handleDeleteTask = (id) => {
        saveProject({ ...project, tasks: project.tasks.filter(t => t.id !== id) });
        setConfirmDeleteTaskId(null);
        showSuccess('Task deleted.');
    };

    const handleStatusChange = (taskId, newStatus) => {
        saveProject({ ...project, tasks: project.tasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t) });
    };

    const handleMoveTask = (taskId, dir) => {
        const sorted = [...project.tasks].sort((a, b) => (a.order || 0) - (b.order || 0));
        const idx = sorted.findIndex(t => t.id === taskId);
        if (dir === 'up' && idx === 0) return;
        if (dir === 'down' && idx === sorted.length - 1) return;
        const swapIdx = dir === 'up' ? idx - 1 : idx + 1;
        const newTasks = [...sorted];
        const tmp = newTasks[idx].order;
        newTasks[idx]     = { ...newTasks[idx],     order: newTasks[swapIdx].order };
        newTasks[swapIdx] = { ...newTasks[swapIdx], order: tmp };
        saveProject({ ...project, tasks: newTasks });
    };

    // ── Shared styles ────────────────────────────────────────────────
    const card       = { backgroundColor: '#ffffff', borderRadius: '16px', padding: '24px', border: '1px solid #eaeaea' };
    const inputStyle = { width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box' };
    const sorted     = [...project.tasks].sort((a, b) => (a.order || 0) - (b.order || 0));
    const displayRating = getDisplayRating();

    return (
        <div style={{ padding: '40px 20px', maxWidth: '820px', margin: '0 auto', fontFamily: "'Space Grotesk', sans-serif" }}>

            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '6px' }}>
                <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#666', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.9em', padding: 0 }}>← Back</button>
                <h2 style={{ margin: 0, color: '#111', fontSize: '1.6em' }}>{project.title}</h2>
            </div>
            <div style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.82em', backgroundColor: 'rgba(0,86,179,0.08)', color: accentColor, padding: '3px 10px', borderRadius: '8px', fontWeight: 'bold' }}>{project.course}</span>
                {/* Public rating badge in header */}
                {displayRating ? (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.85em', color: '#92400e', backgroundColor: '#fffbeb', padding: '3px 10px', borderRadius: '8px', border: '1px solid #fde68a', fontWeight: 'bold' }}>
                        <Stars value={Math.round(displayRating.avg)} size="0.95em" />
                        {displayRating.avg}/5 ({displayRating.count} {displayRating.count === 1 ? 'rating' : 'ratings'})
                    </span>
                ) : (
                    <span style={{ fontSize: '0.82em', color: '#aaa', fontStyle: 'italic' }}>Not yet rated</span>
                )}
            </div>

            {successMsg && (
                <div style={{ backgroundColor: 'rgba(40,167,69,0.1)', border: '1px solid #28a745', color: '#28a745', padding: '12px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center', fontWeight: 'bold' }}>
                    {successMsg}
                </div>
            )}

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '0', marginBottom: '24px', borderBottom: '2px solid #eaeaea' }}>
                {tabs.map(tab => (
                    <button key={tab} onClick={() => setActiveTab(tab)} style={{ padding: '10px 22px', border: 'none', borderBottom: activeTab === tab ? `3px solid ${accentColor}` : '3px solid transparent', backgroundColor: 'transparent', color: activeTab === tab ? accentColor : '#666', fontWeight: activeTab === tab ? 'bold' : '500', fontFamily: "'Space Grotesk', sans-serif", cursor: 'pointer', fontSize: '0.95em', marginBottom: '-2px', textTransform: 'capitalize' }}>
                        {tab}
                    </button>
                ))}
            </div>

            {/* ════ OVERVIEW ════ */}
            {activeTab === 'overview' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div style={card}>
                        {[
                            { label: 'Course',     value: project.course },
                            { label: 'Created',    value: project.createdAt },
                            { label: 'Visibility', value: project.visibility === 'public' ? '🌐 Public' : '🔒 Private' },
                            { label: 'Languages',  value: project.programmingLanguages || '—' },
                        ].map(r => (
                            <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px dashed #eaeaea' }}>
                                <span style={{ fontWeight: 'bold', color: '#333' }}>{r.label}</span>
                                <span style={{ color: '#555' }}>{r.value}</span>
                            </div>
                        ))}
                        {project.githubLink && (
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px dashed #eaeaea' }}>
                                <span style={{ fontWeight: 'bold', color: '#333' }}>GitHub</span>
                                <a href={project.githubLink} target="_blank" rel="noreferrer" style={{ color: accentColor, wordBreak: 'break-all' }}>{project.githubLink}</a>
                            </div>
                        )}
                        {project.demoVideoLink && (
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px dashed #eaeaea' }}>
                                <span style={{ fontWeight: 'bold', color: '#333' }}>Demo Video</span>
                                <a href={project.demoVideoLink} target="_blank" rel="noreferrer" style={{ color: accentColor }}>Watch Demo ↗</a>
                            </div>
                        )}
                        {project.reportLink && (
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px dashed #eaeaea' }}>
                                <span style={{ fontWeight: 'bold', color: '#333' }}>Report</span>
                                <a href={project.reportLink} target="_blank" rel="noreferrer" style={{ color: accentColor }}>View Report ↗</a>
                            </div>
                        )}

                        {/* ── Rating (public) ── */}
                        <div style={{ padding: '16px 0', borderBottom: '1px dashed #eaeaea' }}>
                            <div style={{ fontWeight: 'bold', color: '#333', marginBottom: '10px' }}>⭐ Instructor Rating</div>
                            {isAssignedInstructor ? (
                                <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <Stars
                                            value={myRating}
                                            interactive
                                            hovered={hoverRating}
                                            onHover={setHoverRating}
                                            onClick={handleRate}
                                            size="1.8em"
                                        />
                                        <span style={{ color: '#666', fontSize: '0.85em' }}>
                                            {myRating > 0 ? `Your rating: ${myRating}/5` : 'Click to rate'}
                                        </span>
                                    </div>
                                    {displayRating && displayRating.count > 1 && (
                                        <div style={{ marginTop: '6px', color: '#888', fontSize: '0.8em' }}>
                                            Average across {displayRating.count} instructors: {displayRating.avg}/5
                                        </div>
                                    )}
                                </div>
                            ) : displayRating ? (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <Stars value={Math.round(displayRating.avg)} size="1.6em" />
                                    <span style={{ color: '#555', fontSize: '0.9em' }}>{displayRating.avg}/5 ({displayRating.count} {displayRating.count === 1 ? 'rating' : 'ratings'})</span>
                                </div>
                            ) : (
                                <span style={{ color: '#aaa', fontStyle: 'italic', fontSize: '0.88em' }}>
                                    {(project.collaborators || []).some(c => c.role === 'Course Instructor')
                                        ? 'No rating submitted yet.'
                                        : 'No instructor assigned yet.'}
                                </span>
                            )}
                        </div>

                        {/* ── Project-level instructor feedback (members only) ── */}
                        {isMember && (
                            <div style={{ padding: '16px 0' }}>
                                <div style={{ fontWeight: 'bold', color: '#333', marginBottom: '8px' }}>💬 Instructor Feedback</div>
                                {(project.instructorFeedback || []).length === 0 && !isAssignedInstructor ? (
                                    <span style={{ color: '#aaa', fontStyle: 'italic', fontSize: '0.88em' }}>
                                        {(project.collaborators || []).some(c => c.role === 'Course Instructor')
                                            ? 'No feedback yet.'
                                            : 'No instructor assigned yet.'}
                                    </span>
                                ) : (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                        {(project.instructorFeedback || []).map(fb => (
                                            <div key={fb.instructorEmail} style={{ padding: '12px', backgroundColor: '#f8faff', borderRadius: '8px', border: '1px solid #e0e7ff' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                                    <div style={{ fontWeight: 'bold', color: '#4338ca', fontSize: '0.82em', marginBottom: '6px' }}>{fb.instructorName}</div>
                                                    {isAssignedInstructor && fb.instructorEmail === user?.email && !editingProjFeedback && (
                                                        <button onClick={() => { setProjFeedbackDraft(fb.comment); setEditingProjFeedback(true); }} style={{ padding: '3px 8px', fontSize: '0.75em', backgroundColor: 'transparent', color: '#6366f1', border: '1px solid #c7d2fe', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>Edit</button>
                                                    )}
                                                </div>
                                                {isAssignedInstructor && fb.instructorEmail === user?.email && editingProjFeedback ? (
                                                    <div>
                                                        <textarea value={projFeedbackDraft} onChange={e => setProjFeedbackDraft(e.target.value)} rows={3} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #c7d2fe', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.85em', color: '#333', resize: 'vertical', boxSizing: 'border-box' }} autoFocus />
                                                        <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
                                                            <button onClick={() => saveProjFeedback(projFeedbackDraft)} style={{ padding: '5px 12px', backgroundColor: '#0056b3', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.8em' }}>Save</button>
                                                            <button onClick={() => saveProjFeedback('')} style={{ padding: '5px 12px', backgroundColor: 'transparent', color: '#dc3545', border: '1px solid #dc3545', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.8em' }}>Remove</button>
                                                            <button onClick={() => setEditingProjFeedback(false)} style={{ padding: '5px 10px', backgroundColor: 'transparent', color: '#888', border: '1px solid #ddd', borderRadius: '6px', cursor: 'pointer', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.8em' }}>Cancel</button>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <p style={{ margin: 0, color: '#374151', fontSize: '0.88em', lineHeight: '1.5', whiteSpace: 'pre-wrap' }}>{fb.comment}</p>
                                                )}
                                            </div>
                                        ))}
                                        {/* Add feedback button for assigned instructor who hasn't written one yet */}
                                        {isAssignedInstructor && !getMyProjFeedback() && !editingProjFeedback && (
                                            <button onClick={() => { setProjFeedbackDraft(''); setEditingProjFeedback(true); }} style={{ alignSelf: 'flex-start', padding: '7px 14px', backgroundColor: 'transparent', color: '#6366f1', border: '1px solid #c7d2fe', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.82em' }}>+ Add Feedback</button>
                                        )}
                                        {isAssignedInstructor && !getMyProjFeedback() && editingProjFeedback && (
                                            <div style={{ padding: '12px', backgroundColor: '#f8faff', borderRadius: '8px', border: '1px solid #e0e7ff' }}>
                                                <div style={{ fontWeight: 'bold', color: '#4338ca', fontSize: '0.82em', marginBottom: '6px' }}>{myInstructorName}</div>
                                                <textarea value={projFeedbackDraft} onChange={e => setProjFeedbackDraft(e.target.value)} rows={3} placeholder="Write your overall feedback…" style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #c7d2fe', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.85em', color: '#333', resize: 'vertical', boxSizing: 'border-box' }} autoFocus />
                                                <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
                                                    <button onClick={() => saveProjFeedback(projFeedbackDraft)} style={{ padding: '5px 12px', backgroundColor: '#0056b3', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.8em' }}>Save</button>
                                                    <button onClick={() => setEditingProjFeedback(false)} style={{ padding: '5px 10px', backgroundColor: 'transparent', color: '#888', border: '1px solid #ddd', borderRadius: '6px', cursor: 'pointer', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.8em' }}>Cancel</button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ════ TEAM ════ */}
            {activeTab === 'team' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div style={card}>
                        <h3 style={{ margin: '0 0 16px 0', color: '#111', fontSize: '1em' }}>Project Members</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <MemberRow name={getUserName(ownerEmail)} email={ownerEmail} badge="Creator" badgeColor={accentColor} />
                            {project.collaborators.length === 0
                                ? <p style={{ color: '#999', fontSize: '0.88em', textAlign: 'center', margin: '8px 0' }}>No collaborators yet.</p>
                                : project.collaborators.map(c => (
                                    <MemberRow key={c.email} name={c.name} email={c.email}
                                        badge={c.role}
                                        badgeColor={c.role === 'Course Instructor' ? '#6366f1' : '#10B981'}
                                        action={isCreator && c.role !== 'Course Instructor'
                                            ? <button onClick={() => handleRemoveCollaborator(c.email)} style={{ padding: '4px 10px', fontSize: '0.78em', borderRadius: '6px', border: '1px solid #dc3545', backgroundColor: 'transparent', color: '#dc3545', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>Remove</button>
                                            : null}
                                    />
                                ))
                            }
                        </div>
                    </div>

                    {isCreator && (
                        <div style={card}>
                            <h3 style={{ margin: '0 0 6px 0', color: '#111', fontSize: '1em' }}>Invite People</h3>
                            <p style={{ color: '#888', fontSize: '0.85em', margin: '0 0 12px 0' }}>
                                {isBachelor ? 'Search for a course instructor linked to Bachelor Project.' : 'Search for students or instructors linked to this course.'}
                            </p>
                            <input type="text" placeholder="Search by name or email…" value={searchQuery} onChange={e => handleSearch(e.target.value)} style={{ ...inputStyle, marginBottom: '10px' }} />
                            {searchResults.length > 0 && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    {searchResults.map(u => {
                                        const st   = getInviteStatus(u.email);
                                        const name = u.firstName && u.lastName ? `${u.firstName} ${u.lastName}` : u.email;
                                        return (
                                            <div key={u.email} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', backgroundColor: '#f9fafb', borderRadius: '10px', border: '1px solid #eaeaea' }}>
                                                <div>
                                                    <div style={{ fontWeight: 'bold', color: '#111', fontSize: '0.9em' }}>{name}</div>
                                                    <div style={{ color: '#888', fontSize: '0.8em' }}>{u.email} · {u.role}</div>
                                                </div>
                                                {st === 'added' ? <span style={{ fontSize: '0.78em', color: '#10B981', fontWeight: 'bold' }}>Already Added</span>
                                                    : st === 'pending'
                                                        ? <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                                            <span style={{ fontSize: '0.78em', color: '#d97706', fontWeight: 'bold' }}>Invitation Sent</span>
                                                            <button onClick={() => handleCancelInvite(u.email)} style={{ padding: '4px 10px', fontSize: '0.78em', borderRadius: '6px', border: '1px solid #dc3545', backgroundColor: 'transparent', color: '#dc3545', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>Cancel</button>
                                                          </div>
                                                        : <button onClick={() => handleSendInvite(u)} style={{ padding: '6px 14px', fontSize: '0.82em', borderRadius: '8px', border: 'none', backgroundColor: accentColor, color: 'white', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>Invite</button>
                                                }
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                            {searchQuery.trim() && searchResults.length === 0 && <p style={{ color: '#999', fontSize: '0.88em', textAlign: 'center' }}>No matching users found.</p>}
                        </div>
                    )}

                    {isCreator && (
                        <div style={card}>
                            <h3 style={{ margin: '0 0 16px 0', color: '#111', fontSize: '1em' }}>Invitation Status</h3>
                            {project.invitations.length === 0
                                ? <p style={{ color: '#999', fontSize: '0.88em', textAlign: 'center' }}>No invitations sent yet.</p>
                                : (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        {project.invitations.map(inv => {
                                            const sc = INV_STATUS_COLORS[inv.status] || INV_STATUS_COLORS.Pending;
                                            return (
                                                <div key={inv.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', backgroundColor: '#f9fafb', borderRadius: '10px', border: '1px solid #eaeaea' }}>
                                                    <div>
                                                        <div style={{ fontWeight: 'bold', color: '#111', fontSize: '0.9em' }}>{inv.toName}</div>
                                                        <div style={{ color: '#888', fontSize: '0.8em' }}>{inv.toEmail} · {inv.toRole}</div>
                                                    </div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                        <span style={{ fontSize: '0.78em', backgroundColor: sc.bg, color: sc.color, padding: '3px 10px', borderRadius: '6px', fontWeight: 'bold' }}>
                                                            {inv.status === 'Pending' ? 'No Reply' : inv.status}
                                                        </span>
                                                        {inv.status === 'Pending' && (
                                                            <button onClick={() => handleCancelInvite(inv.toEmail)} style={{ padding: '4px 10px', fontSize: '0.78em', borderRadius: '6px', border: '1px solid #dc3545', backgroundColor: 'transparent', color: '#dc3545', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>Cancel</button>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )
                            }
                        </div>
                    )}
                </div>
            )}

            {/* ════ TASKS ════ */}
            {activeTab === 'tasks' && (
                <div>
                    {isCreator && (
                        <button onClick={openCreateTask} style={{ width: '100%', padding: '13px', backgroundColor: accentColor, color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.95em', marginBottom: '18px' }}>
                            + Add New Task
                        </button>
                    )}

                    {sorted.length === 0
                        ? <div style={{ textAlign: 'center', padding: '60px 20px', color: '#999', ...card }}><p style={{ margin: 0 }}>No tasks yet.{isCreator ? ' Add one above.' : ''}</p></div>
                        : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                {sorted.map((task, idx) => {
                                    const sc           = STATUS_COLORS[task.status] || STATUS_COLORS.Pending;
                                    const assignedName = task.assignedTo ? getUserName(task.assignedTo) : null;
                                    const canEditStatus = isCreator || (isCollaborator && task.assignedTo === user?.email);
                                    const myComment    = isAssignedInstructor ? getMyTaskComment(task) : null;
                                    const isEditingThis = editingTaskFeedback === task.id;

                                    return (
                                        <div key={task.id} style={{ backgroundColor: '#ffffff', borderRadius: '14px', padding: '16px 20px', border: '1px solid #eaeaea', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                                                <div style={{ flex: 1 }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                                                        <span style={{ fontSize: '0.72em', color: '#bbb', fontWeight: 'bold' }}>#{idx + 1}</span>
                                                        <span style={{ fontWeight: 'bold', color: '#111', fontSize: '1em' }}>{task.title}</span>
                                                    </div>
                                                    <p style={{ margin: '0 0 8px 0', color: '#666', fontSize: '0.87em' }}>{task.description}</p>
                                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', fontSize: '0.82em', color: '#777' }}>
                                                        {!isBachelor && assignedName && <span>👤 {assignedName}</span>}
                                                        <span>📅 {task.deadline}</span>
                                                    </div>
                                                </div>
                                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px', flexShrink: 0 }}>
                                                    {canEditStatus
                                                        ? <select value={task.status} onChange={e => handleStatusChange(task.id, e.target.value)} style={{ padding: '4px 8px', borderRadius: '6px', border: `1px solid ${sc.color}`, backgroundColor: sc.bg, color: sc.color, fontFamily: "'Space Grotesk', sans-serif", fontWeight: 'bold', fontSize: '0.78em', cursor: 'pointer' }}>
                                                            <option value="Pending">Pending</option>
                                                            <option value="Postponed">Postponed</option>
                                                            <option value="Completed">Completed</option>
                                                          </select>
                                                        : <span style={{ fontSize: '0.78em', backgroundColor: sc.bg, color: sc.color, padding: '3px 10px', borderRadius: '6px', fontWeight: 'bold' }}>{task.status}</span>
                                                    }
                                                    {isCreator && (
                                                        <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                                                            <button onClick={() => handleMoveTask(task.id, 'up')} disabled={idx === 0} style={{ padding: '3px 7px', border: '1px solid #ddd', borderRadius: '5px', backgroundColor: '#f9fafb', color: idx === 0 ? '#ccc' : '#555', cursor: idx === 0 ? 'default' : 'pointer', fontSize: '0.8em', fontFamily: "'Space Grotesk', sans-serif" }}>↑</button>
                                                            <button onClick={() => handleMoveTask(task.id, 'down')} disabled={idx === sorted.length - 1} style={{ padding: '3px 7px', border: '1px solid #ddd', borderRadius: '5px', backgroundColor: '#f9fafb', color: idx === sorted.length - 1 ? '#ccc' : '#555', cursor: idx === sorted.length - 1 ? 'default' : 'pointer', fontSize: '0.8em', fontFamily: "'Space Grotesk', sans-serif" }}>↓</button>
                                                            <button onClick={() => openEditTask(task)} style={{ padding: '3px 8px', border: `1px solid ${accentColor}`, borderRadius: '5px', backgroundColor: 'transparent', color: accentColor, cursor: 'pointer', fontWeight: 'bold', fontSize: '0.78em', fontFamily: "'Space Grotesk', sans-serif" }}>Edit</button>
                                                            <button onClick={() => setConfirmDeleteTaskId(task.id)} style={{ padding: '3px 8px', border: '1px solid #dc3545', borderRadius: '5px', backgroundColor: 'transparent', color: '#dc3545', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.78em', fontFamily: "'Space Grotesk', sans-serif" }}>Del</button>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* ── Instructor feedback on this task (members only) ── */}
                                            {isMember && (
                                                <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px dashed #eaeaea' }}>
                                                    {/* All instructors' comments (read-only for non-instructors) */}
                                                    {(task.instructorComments || []).filter(c => c.instructorEmail !== user?.email).map(c => (
                                                        <div key={c.instructorEmail} style={{ marginBottom: '8px', padding: '8px 10px', backgroundColor: '#f8faff', borderRadius: '6px', border: '1px solid #e0e7ff' }}>
                                                            <div style={{ fontWeight: 'bold', color: '#4338ca', fontSize: '0.78em', marginBottom: '3px' }}>{c.instructorName}</div>
                                                            <p style={{ margin: 0, color: '#374151', fontSize: '0.85em', lineHeight: '1.4', whiteSpace: 'pre-wrap' }}>{c.comment}</p>
                                                        </div>
                                                    ))}

                                                    {/* This instructor's own comment */}
                                                    {isAssignedInstructor && (
                                                        isEditingThis ? (
                                                            <div style={{ padding: '8px 10px', backgroundColor: '#f8faff', borderRadius: '6px', border: '1px solid #c7d2fe' }}>
                                                                <div style={{ fontWeight: 'bold', color: '#4338ca', fontSize: '0.78em', marginBottom: '5px' }}>{myInstructorName}</div>
                                                                <textarea value={taskFeedbackDraft} onChange={e => setTaskFeedbackDraft(e.target.value)} rows={2} placeholder="Write your feedback on this task…" style={{ width: '100%', padding: '7px', borderRadius: '6px', border: '1px solid #c7d2fe', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.83em', color: '#333', resize: 'vertical', boxSizing: 'border-box' }} autoFocus />
                                                                <div style={{ display: 'flex', gap: '6px', marginTop: '5px' }}>
                                                                    <button onClick={() => saveTaskComment(task.id, taskFeedbackDraft)} style={{ padding: '4px 10px', backgroundColor: '#0056b3', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.78em' }}>Save</button>
                                                                    {myComment && <button onClick={() => saveTaskComment(task.id, '')} style={{ padding: '4px 10px', backgroundColor: 'transparent', color: '#dc3545', border: '1px solid #dc3545', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.78em' }}>Remove</button>}
                                                                    <button onClick={() => { setEditingTaskFeedback(null); setTaskFeedbackDraft(''); }} style={{ padding: '4px 8px', backgroundColor: 'transparent', color: '#888', border: '1px solid #ddd', borderRadius: '5px', cursor: 'pointer', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.78em' }}>Cancel</button>
                                                                </div>
                                                            </div>
                                                        ) : myComment ? (
                                                            <div style={{ padding: '8px 10px', backgroundColor: '#f8faff', borderRadius: '6px', border: '1px solid #c7d2fe' }}>
                                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3px' }}>
                                                                    <span style={{ fontWeight: 'bold', color: '#4338ca', fontSize: '0.78em' }}>{myInstructorName} (you)</span>
                                                                    <button onClick={() => { setEditingTaskFeedback(task.id); setTaskFeedbackDraft(myComment.comment); }} style={{ padding: '2px 8px', fontSize: '0.72em', backgroundColor: 'transparent', color: '#6366f1', border: '1px solid #c7d2fe', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>Edit</button>
                                                                </div>
                                                                <p style={{ margin: 0, color: '#374151', fontSize: '0.85em', lineHeight: '1.4', whiteSpace: 'pre-wrap' }}>{myComment.comment}</p>
                                                            </div>
                                                        ) : (
                                                            <button onClick={() => { setEditingTaskFeedback(task.id); setTaskFeedbackDraft(''); }} style={{ padding: '4px 10px', fontSize: '0.78em', backgroundColor: 'transparent', color: '#6366f1', border: '1px solid #c7d2fe', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>
                                                                + Add Feedback
                                                            </button>
                                                        )
                                                    )}

                                                    {/* Student/collaborator read-only: show placeholder if no comments */}
                                                    {!isAssignedInstructor && (task.instructorComments || []).length === 0 && (
                                                        <span style={{ color: '#bbb', fontSize: '0.82em', fontStyle: 'italic' }}>No instructor feedback yet.</span>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )
                    }

                    {/* Task Form Modal */}
                    {isTaskFormOpen && (
                        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                            <div style={{ backgroundColor: '#ffffff', padding: '30px', borderRadius: '16px', width: '90%', maxWidth: '480px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', boxSizing: 'border-box' }}>
                                <h3 style={{ margin: '0 0 20px 0', color: '#111' }}>{editingTask ? 'Edit Task' : 'New Task'}</h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '6px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>Task Title *</label>
                                        <input type="text" value={taskForm.title} onChange={e => setTaskForm({ ...taskForm, title: e.target.value })} placeholder="e.g. Build login page" style={inputStyle} />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '6px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>Short Description *</label>
                                        <input type="text" value={taskForm.description} onChange={e => setTaskForm({ ...taskForm, description: e.target.value })} placeholder="One-line description" style={inputStyle} />
                                    </div>
                                    {!isBachelor && (
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '6px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>Assigned Collaborator</label>
                                            <select value={taskForm.assignedTo} onChange={e => setTaskForm({ ...taskForm, assignedTo: e.target.value })} style={inputStyle}>
                                                <option value="">— Unassigned —</option>
                                                {studentCollabs.map(c => <option key={c.email} value={c.email}>{c.name} ({c.email})</option>)}
                                            </select>
                                        </div>
                                    )}
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '6px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>Status</label>
                                        <select value={taskForm.status} onChange={e => setTaskForm({ ...taskForm, status: e.target.value })} style={inputStyle}>
                                            <option value="Pending">Pending</option>
                                            <option value="Postponed">Postponed</option>
                                            <option value="Completed">Completed</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '6px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>Deadline *</label>
                                        <input type="date" value={taskForm.deadline} onChange={e => setTaskForm({ ...taskForm, deadline: e.target.value })} style={inputStyle} />
                                    </div>
                                    {taskFormError && <div style={{ backgroundColor: 'rgba(220,53,69,0.1)', border: '1px solid #dc3545', color: '#dc3545', padding: '10px', borderRadius: '8px', fontWeight: 'bold', fontSize: '0.88em' }}>{taskFormError}</div>}
                                    <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
                                        <button onClick={() => { setIsTaskFormOpen(false); setEditingTask(null); }} style={{ flex: 1, padding: '12px', backgroundColor: '#ffffff', color: '#333', border: '1px solid #ddd', borderRadius: '8px', cursor: 'pointer', fontWeight: '500', fontFamily: "'Space Grotesk', sans-serif" }}>Cancel</button>
                                        <button onClick={handleTaskSubmit} style={{ flex: 1, padding: '12px', backgroundColor: accentColor, color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>{editingTask ? 'Save Changes' : 'Create Task'}</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Delete Task Confirm */}
                    {confirmDeleteTaskId && (
                        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
                            <div style={{ backgroundColor: '#ffffff', padding: '30px', borderRadius: '16px', width: '90%', maxWidth: '360px', textAlign: 'center', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
                                <h3 style={{ margin: '0 0 10px 0', color: '#111' }}>Delete Task?</h3>
                                <p style={{ color: '#666', fontSize: '0.9em', lineHeight: '1.5', marginBottom: '24px' }}>This will permanently remove the task and all its feedback.</p>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <button onClick={() => setConfirmDeleteTaskId(null)} style={{ flex: 1, padding: '11px', backgroundColor: '#ffffff', color: '#333', border: '1px solid #ddd', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>Cancel</button>
                                    <button onClick={() => handleDeleteTask(confirmDeleteTaskId)} style={{ flex: 1, padding: '11px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>Delete</button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* ════ DRAFTS (Bachelor Project, members only) ════ */}
            {activeTab === 'drafts' && isBachelor && isMember && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {(project.thesisDrafts || []).length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '60px 20px', color: '#999', ...card }}>
                            <p style={{ margin: 0 }}>No thesis drafts submitted yet.</p>
                        </div>
                    ) : (
                        (project.thesisDrafts || []).map(draft => {
                            const myDraftComment  = isAssignedInstructor ? getMyDraftComment(draft) : null;
                            const isEditingDraft  = editingDraftFeedback === draft.id;

                            return (
                                <div key={draft.id} style={{ ...card }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <span style={{ fontSize: '1.2em' }}>{draft.isFinal ? '⭐' : '📄'}</span>
                                            <div>
                                                <div style={{ fontWeight: 'bold', color: '#111', fontSize: '0.95em' }}>{draft.name}</div>
                                                <div style={{ display: 'flex', gap: '6px', marginTop: '3px' }}>
                                                    {draft.isFinal && <span style={{ fontSize: '0.72em', backgroundColor: 'rgba(16,185,129,0.12)', color: '#10B981', padding: '2px 7px', borderRadius: '4px', fontWeight: 'bold' }}>Final Draft</span>}
                                                    {!draft.isVisible && !draft.isFinal && <span style={{ fontSize: '0.72em', backgroundColor: '#f3f4f6', color: '#6b7280', padding: '2px 7px', borderRadius: '4px', fontWeight: 'bold' }}>Private</span>}
                                                </div>
                                            </div>
                                        </div>
                                        {(isCreator || isAssignedInstructor) && draft.data && (
                                            <button onClick={() => { const l = document.createElement('a'); l.href = draft.data; l.download = draft.name; document.body.appendChild(l); l.click(); document.body.removeChild(l); }} style={{ padding: '5px 12px', fontSize: '0.78em', backgroundColor: '#10B981', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>
                                                ↓ Download
                                            </button>
                                        )}
                                    </div>

                                    {/* Instructor feedback on this draft */}
                                    <div style={{ paddingTop: '12px', borderTop: '1px dashed #eaeaea' }}>
                                        <div style={{ fontWeight: 'bold', color: '#555', fontSize: '0.82em', marginBottom: '8px' }}>💬 Instructor Feedback</div>

                                        {/* Other instructors' comments */}
                                        {(draft.instructorComments || []).filter(c => c.instructorEmail !== user?.email).map(c => (
                                            <div key={c.instructorEmail} style={{ marginBottom: '8px', padding: '8px 10px', backgroundColor: '#f8faff', borderRadius: '6px', border: '1px solid #e0e7ff' }}>
                                                <div style={{ fontWeight: 'bold', color: '#4338ca', fontSize: '0.78em', marginBottom: '3px' }}>{c.instructorName}</div>
                                                <p style={{ margin: 0, color: '#374151', fontSize: '0.85em', lineHeight: '1.4', whiteSpace: 'pre-wrap' }}>{c.comment}</p>
                                            </div>
                                        ))}

                                        {/* This instructor's own comment */}
                                        {isAssignedInstructor && (
                                            isEditingDraft ? (
                                                <div style={{ padding: '8px 10px', backgroundColor: '#f8faff', borderRadius: '6px', border: '1px solid #c7d2fe' }}>
                                                    <div style={{ fontWeight: 'bold', color: '#4338ca', fontSize: '0.78em', marginBottom: '5px' }}>{myInstructorName} (you)</div>
                                                    <textarea value={draftFeedbackDraft} onChange={e => setDraftFeedbackDraft(e.target.value)} rows={3} placeholder="Write your feedback on this draft…" style={{ width: '100%', padding: '7px', borderRadius: '6px', border: '1px solid #c7d2fe', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.83em', color: '#333', resize: 'vertical', boxSizing: 'border-box' }} autoFocus />
                                                    <div style={{ display: 'flex', gap: '6px', marginTop: '5px' }}>
                                                        <button onClick={() => saveDraftComment(draft.id, draftFeedbackDraft)} style={{ padding: '4px 10px', backgroundColor: '#0056b3', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.78em' }}>Save</button>
                                                        {myDraftComment && <button onClick={() => saveDraftComment(draft.id, '')} style={{ padding: '4px 10px', backgroundColor: 'transparent', color: '#dc3545', border: '1px solid #dc3545', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.78em' }}>Remove</button>}
                                                        <button onClick={() => { setEditingDraftFeedback(null); setDraftFeedbackDraft(''); }} style={{ padding: '4px 8px', backgroundColor: 'transparent', color: '#888', border: '1px solid #ddd', borderRadius: '5px', cursor: 'pointer', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.78em' }}>Cancel</button>
                                                    </div>
                                                </div>
                                            ) : myDraftComment ? (
                                                <div style={{ padding: '8px 10px', backgroundColor: '#f8faff', borderRadius: '6px', border: '1px solid #c7d2fe' }}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3px' }}>
                                                        <span style={{ fontWeight: 'bold', color: '#4338ca', fontSize: '0.78em' }}>{myInstructorName} (you)</span>
                                                        <button onClick={() => { setEditingDraftFeedback(draft.id); setDraftFeedbackDraft(myDraftComment.comment); }} style={{ padding: '2px 8px', fontSize: '0.72em', backgroundColor: 'transparent', color: '#6366f1', border: '1px solid #c7d2fe', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>Edit</button>
                                                    </div>
                                                    <p style={{ margin: 0, color: '#374151', fontSize: '0.85em', lineHeight: '1.4', whiteSpace: 'pre-wrap' }}>{myDraftComment.comment}</p>
                                                </div>
                                            ) : (
                                                <button onClick={() => { setEditingDraftFeedback(draft.id); setDraftFeedbackDraft(''); }} style={{ padding: '4px 10px', fontSize: '0.78em', backgroundColor: 'transparent', color: '#6366f1', border: '1px solid #c7d2fe', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>
                                                    + Add Feedback
                                                </button>
                                            )
                                        )}

                                        {/* Student read-only: placeholder if no comments */}
                                        {!isAssignedInstructor && (draft.instructorComments || []).length === 0 && (
                                            <span style={{ color: '#bbb', fontSize: '0.82em', fontStyle: 'italic' }}>No feedback on this draft yet.</span>
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            )}
        </div>
    );
}

function MemberRow({ name, email, badge, badgeColor, action }) {
    return (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', backgroundColor: '#f9fafb', borderRadius: '10px', border: '1px solid #eaeaea' }}>
            <div>
                <div style={{ fontWeight: 'bold', color: '#111', fontSize: '0.9em' }}>{name}</div>
                <div style={{ color: '#888', fontSize: '0.8em' }}>{email}</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '0.75em', backgroundColor: `${badgeColor}18`, color: badgeColor, padding: '3px 10px', borderRadius: '6px', fontWeight: 'bold' }}>{badge}</span>
                {action}
            </div>
        </div>
    );
}

export default ProjectDetail;
