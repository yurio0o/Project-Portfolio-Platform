import React, { useState, useEffect } from 'react';


const STATUS_COLORS = {
    Pending:   { bg: 'rgba(136,128,112,0.15)', color: '#888070' },
    Postponed: { bg: 'rgba(201,168,76,0.15)',  color: '#C9A84C' },
    Completed: { bg: 'rgba(76,175,118,0.15)',  color: '#4CAF76' },
};

const INV_STATUS_COLORS = {
    Accepted: { bg: 'rgba(76,175,118,0.15)',  color: '#4CAF76' },
    Rejected: { bg: 'rgba(217,79,79,0.15)',   color: '#D94F4F' },
    Pending:  { bg: 'rgba(201,168,76,0.15)',  color: '#C9A84C' },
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
                        color: (interactive ? (hovered || value) : value) >= star ? '#C9A84C' : '#303030',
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
            {label && <div style={{ fontWeight: 700, color: '#888070', fontSize: '0.85em', marginBottom: '6px' }}>{label}</div>}
            {isEditing ? (
                <div>
                    <textarea
                        value={draft}
                        onChange={e => setDraft(e.target.value)}
                        rows={3}
                        placeholder="Type your feedback…"
                        style={{ width: '100%', padding: '10px', borderRadius: '12px', border: '1px solid #303030', backgroundColor: '#1C1C1C', fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif", fontSize: '0.88em', color: '#F9F6EE', resize: 'vertical', boxSizing: 'border-box', outline: 'none' }}
                        autoFocus
                    />
                    <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                        <button onClick={() => onSave(draft)} style={{ padding: '6px 14px', backgroundColor: '#C9A84C', color: '#0C0C0C', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: 700, fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif", fontSize: '0.82em' }}>Save</button>
                        <button onClick={() => onSave('')} style={{ padding: '6px 14px', backgroundColor: 'transparent', color: '#D94F4F', border: '1px solid rgba(217,79,79,0.4)', borderRadius: '10px', cursor: 'pointer', fontWeight: 700, fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif", fontSize: '0.82em' }}>Remove</button>
                        <button onClick={onRemove} style={{ padding: '6px 12px', backgroundColor: 'transparent', color: '#888070', border: '1px solid #303030', borderRadius: '10px', cursor: 'pointer', fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif", fontSize: '0.82em' }}>Cancel</button>
                    </div>
                </div>
            ) : value ? (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                    <p style={{ margin: 0, color: '#888070', fontSize: '0.88em', lineHeight: '1.5', flex: 1, whiteSpace: 'pre-wrap' }}>{value}</p>
                    {canEdit && (
                        <button onClick={onEdit} style={{ flexShrink: 0, padding: '4px 10px', backgroundColor: 'transparent', color: '#C9A84C', border: '1px solid rgba(201,168,76,0.35)', borderRadius: '8px', cursor: 'pointer', fontWeight: 700, fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif", fontSize: '0.78em' }}>Edit</button>
                    )}
                </div>
            ) : (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: '#5A554A', fontSize: '0.85em', fontStyle: 'italic' }}>{placeholder}</span>
                    {canEdit && (
                        <button onClick={onEdit} style={{ padding: '4px 10px', backgroundColor: 'transparent', color: '#C9A84C', border: '1px solid rgba(201,168,76,0.35)', borderRadius: '8px', cursor: 'pointer', fontWeight: 700, fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif", fontSize: '0.78em' }}>Add Feedback</button>
                    )}
                </div>
            )}
        </div>
    );
}

function ProjectDetail({ projectId, ownerEmail, user, onBack, readOnly = false, setCurrentView, setSelectedPortfolio, setViewedInstructor, lightMode = false }) {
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

    // Rating
    const [myRating, setMyRating]     = useState(0);
    const [hoverRating, setHoverRating] = useState(0);

    // Project-level feedback
    const [editingProjFeedback, setEditingProjFeedback] = useState(false);
    const [projFeedbackDraft, setProjFeedbackDraft]     = useState('');

    // Per-task feedback
    const [editingTaskFeedback, setEditingTaskFeedback] = useState(null);
    const [taskFeedbackDraft, setTaskFeedbackDraft]     = useState('');

    // Per-draft feedback
    const [editingDraftFeedback, setEditingDraftFeedback] = useState(null);
    const [draftFeedbackDraft, setDraftFeedbackDraft]     = useState('');

    // Project edit modal
    // Project edit modal
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editForm, setEditForm]     = useState({});

    // Flag modal
    const [flagModalOpen, setFlagModalOpen] = useState(false);
    const [flagReason, setFlagReason]       = useState('');
    const [flagError, setFlagError]         = useState('');

    // Thesis drafts
const [isThesisModalOpen, setIsThesisModalOpen] = useState(false);
const [thesisFile, setThesisFile] = useState(null);
const [thesisFileName, setThesisFileName] = useState('');
const [thesisSubmitting, setThesisSubmitting] = useState(false);
const [thesisError, setThesisError] = useState('');

    const openEditModal = () => {
        setEditForm({
            title: project.title || '',
            githubLink: project.githubLink || '',
            reportLink: project.reportLink || '',
            programmingLanguages: project.programmingLanguages || '',
            demoVideoLink: project.demoVideoLink || '',
            visibility: project.visibility || 'public',
            showOnPortfolio: project.showOnPortfolio !== false,
        });
        setIsEditOpen(true);
    };

    const saveEditModal = () => {
        if (!editForm.title.trim()) return;
        const updated = { ...project, ...editForm };
        saveProject(updated);
        setIsEditOpen(false);
        showSuccess('Project updated.');
    };

    const handleFlag = () => {
        if (!flagReason.trim()) { setFlagError('Please provide a reason for flagging.'); return; }
        const flaggerName = getUserName(user.email);
        const updated = {
            ...project,
            flagged: true,
            flagReason: flagReason.trim(),
            flaggedBy: user.email,
            flaggedByName: flaggerName,
            flaggedAt: new Date().toISOString(),
            isDeactivated: true,
            appeal: null,
        };
        saveProject(updated);
        pushOldNotif(ownerEmail, `Your project "${project.title}" has been flagged by ${flaggerName}. Reason: ${flagReason.trim()}`);
        pushUserNotif(ownerEmail, `Your project "${project.title}" has been flagged and deactivated. Reason: ${flagReason.trim()}`, 'flag');
        setFlagModalOpen(false);
        setFlagReason('');
        setFlagError('');
        showSuccess('Project flagged and deactivated.');
    };

    const handleUnflag = () => {
        const updated = {
            ...project,
            flagged: false,
            flagReason: '',
            flaggedBy: '',
            flaggedByName: '',
            flaggedAt: '',
            isDeactivated: false,
            appeal: null,
        };
        saveProject(updated);
        pushUserNotif(ownerEmail, `Your project "${project.title}" has been reactivated.`, 'flag');
        showSuccess('Project unflagged and reactivated.');
    };

    // ── Design tokens ──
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

    const pushOldNotif = (toEmail, message) => {
        const notifs = JSON.parse(localStorage.getItem('guc_notifications')) || [];
        notifs.push({ id: Date.now() + Math.random(), toEmail, message, projectId, read: false, createdAt: new Date().toISOString() });
        localStorage.setItem('guc_notifications', JSON.stringify(notifs));
    };

    const pushUserNotif = (toEmail, message, type = 'feedback') => {
        const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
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

    const getUserProfileData = (email) => {
        const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        return allUsers.find(u => u.email === email) || null;
    };

    const getUserName = (email) => {
        const u = getUserProfileData(email);
        if (!u) return email;
        if (u.firstName && u.lastName) {
            const base = `${u.firstName} ${u.lastName}`;
            return u.role === 'Course Instructor' ? `Dr. ${base}` : base;
        }
        return email;
    };

    const handleMemberClick = (email, role) => {
        if (!setCurrentView) return;
        const memberData = getUserProfileData(email);
        
        if (role === 'Course Instructor') {
            if (setViewedInstructor) {
                setViewedInstructor(memberData);
                setCurrentView('public-instructor-profile');
            }
        } else {
            if (setSelectedPortfolio) {
                setSelectedPortfolio(email);
                setCurrentView('public-portfolio');
            }
        }
    };

   const notifyStudent = (toEmail, message, type) => {
        const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const updated = allUsers.map(u => u.email !== toEmail ? u : {
            ...u,
            notifications: [...(u.notifications || []), { id: Date.now() + Math.random(), message, type, date: new Date().toISOString(), isRead: false }]
        });
        localStorage.setItem('guc_users', JSON.stringify(updated));
    };

    

    const handleAdminToggleDeactivate = () => {
        const next = !project.isDeactivated;
        saveProject({ ...project, isDeactivated: next });
        showSuccess(next ? 'Project deactivated.' : 'Project activated.');
    };

    if (!project) return (
        <div style={{ padding: '40px', textAlign: 'center', color: D.muted, fontFamily: D.fontBody }}>
            Loading project…
        </div>
    );

    const isBachelor       = project.course === 'Bachelor Project';
    const isAdmin          = user?.role === 'Administrator';
    const isCreator        = user?.email === ownerEmail;
    const isCollaborator   = !isCreator && (project.collaborators || []).some(c => c.email === user?.email && c.role === 'Collaborator');
    const isAssignedInstructor = user?.role === 'Course Instructor' && (project.collaborators || []).some(c => c.email === user?.email && c.role === 'Course Instructor');
    const isMember         = isCreator || isCollaborator || isAssignedInstructor;
    const studentCollabs   = (project.collaborators || []).filter(c => c.role === 'Collaborator');
    const myInstructorName = user ? getUserName(user.email) : '';
    const canFlag = !project.flagged && (user?.role === 'Course Instructor' || isAdmin);

    const tabs = ['overview', 'team', 'tasks'];
    if (isBachelor && isMember) tabs.push('drafts');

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
    const handleThesisSubmit = () => {
    if (!thesisFile) { setThesisError('Please attach a file.'); return; }
    setThesisSubmitting(true);
    const reader = new FileReader();
    reader.onloadend = () => {
        const newDraft = {
            id: Date.now(),
            name: thesisFileName || thesisFile.name,
            data: reader.result,
            isFinal: false,
            isVisible: true,
            submittedAt: new Date().toISOString(),
            instructorComments: [],
        };
        const updated = { ...project, thesisDrafts: [...(project.thesisDrafts || []), newDraft] };
        saveProject(updated);
        setIsThesisModalOpen(false);
        setThesisFile(null);
        setThesisFileName('');
        setThesisError('');
        setThesisSubmitting(false);
        showSuccess('Thesis draft submitted.');
        if (isAssignedInstructor || project.collaborators.some(c => c.role === 'Course Instructor')) {
            notifyFeedback(
                [project.collaborators.find(c => c.role === 'Course Instructor')?.email].filter(Boolean),
                `A new thesis draft "${newDraft.name}" was submitted for "${project.title}".`
            );
        }
    };
    reader.readAsDataURL(thesisFile);
};

const handleSetFinalDraft = (draftId) => {
    const thesisDrafts = (project.thesisDrafts || []).map(d => ({ ...d, isFinal: d.id === draftId }));
    saveProject({ ...project, thesisDrafts });
    showSuccess('Final draft updated.');
};

const handleDeleteDraft = (draftId) => {
    const thesisDrafts = (project.thesisDrafts || []).filter(d => d.id !== draftId);
    saveProject({ ...project, thesisDrafts });
    showSuccess('Draft removed.');
};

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

    // ── Shared dark card style ──
    const card      = { backgroundColor: D.black2, borderRadius: D.radius, padding: '24px', border: `1px solid ${D.border}` };
    const inputStyle = { width: '100%', padding: '11px 15px', borderRadius: D.radius, border: `1px solid ${D.border}`, backgroundColor: D.black3, color: D.white, fontFamily: D.fontBody, fontSize: '0.88rem', outline: 'none', boxSizing: 'border-box' };
    const sorted     = [...project.tasks].sort((a, b) => (a.order || 0) - (b.order || 0));
    const displayRating = getDisplayRating();

    return (
       <div style={{ padding: '40px 20px', maxWidth: '820px', margin: '0 auto', fontFamily: D.fontBody, backgroundColor: D.black, minHeight: '100vh' }}>

           {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '6px' }}>
                <button
                    onClick={onBack}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: D.muted, display: 'inline-flex', alignItems: 'center', gap: '6px', fontFamily: D.fontBody, fontSize: '0.85rem', fontWeight: 500, padding: 0, transition: 'color 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.color = D.white}
                    onMouseLeave={e => e.currentTarget.style.color = D.muted}
                >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>
                    Back
                </button>
                <h2 style={{ margin: 0, fontFamily: D.fontDisplay, color: D.white, fontSize: '1.6rem', fontWeight: 700 }}>{project.title}</h2>
               {(user?.role === 'Administrator' || user?.role === 'Course Instructor') && !isCreator && (
                    project.flagged ? (
                        <button
                            onClick={handleUnflag}
                            style={{ background: 'none', border: `1px solid rgba(76,175,118,0.4)`, cursor: 'pointer', color: D.green, padding: '4px 12px', display: 'flex', alignItems: 'center', gap: '5px', borderRadius: '8px', fontFamily: D.fontBody, fontSize: '0.78rem', fontWeight: 700, flexShrink: 0 }}
                            title="Remove flag"
                        >
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
                            Unflag
                        </button>
                    ) : (
                        <button
                            onClick={() => { setFlagModalOpen(true); setFlagReason(''); setFlagError(''); }}
                            style={{ background: 'none', border: `1px solid rgba(217,79,79,0.4)`, cursor: 'pointer', color: D.red, padding: '4px 12px', display: 'flex', alignItems: 'center', gap: '5px', borderRadius: '8px', fontFamily: D.fontBody, fontSize: '0.78rem', fontWeight: 700, flexShrink: 0 }}
                            title="Flag project"
                        >
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>
                            Flag Project
                        </button>
                    )
                )}
               {isCreator && !readOnly && (
                    <button
                        onClick={openEditModal}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: D.muted, padding: '4px', display: 'flex', alignItems: 'center', borderRadius: '6px', transition: 'color 0.2s', flexShrink: 0 }}
                        onMouseEnter={e => e.currentTarget.style.color = D.gold}
                        onMouseLeave={e => e.currentTarget.style.color = D.muted}
                        title="Edit project"
                    >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                    </button>
                )}
            </div>
            <div style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.78em', backgroundColor: 'rgba(201,168,76,0.12)', color: D.gold, padding: '3px 10px', borderRadius: '10px', fontWeight: 700 }}>{project.course}</span>
                {displayRating ? (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.85em', color: D.gold, backgroundColor: 'rgba(201,168,76,0.08)', padding: '3px 10px', borderRadius: '10px', border: '1px solid rgba(201,168,76,0.2)', fontWeight: 700 }}>
                        <Stars value={Math.round(displayRating.avg)} size="0.95em" />
                        {displayRating.avg}/5 ({displayRating.count} {displayRating.count === 1 ? 'rating' : 'ratings'})
                    </span>
                ) : (
                    <span style={{ fontSize: '0.82em', color: D.muted2, fontStyle: 'italic' }}>Not yet rated</span>
                )}
            </div>

            {/* Success alert */}
            {successMsg && (
                <div style={{ backgroundColor: 'rgba(76,175,118,0.1)', border: '1px solid rgba(76,175,118,0.3)', color: D.green, padding: '12px', borderRadius: D.radius, marginBottom: '20px', textAlign: 'center', fontWeight: 600, fontSize: '0.88rem' }}>
                    {successMsg}
                </div>
            )}

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '0', marginBottom: '24px', borderBottom: `2px solid ${D.border}` }}>
                {tabs.map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        style={{ padding: '10px 22px', border: 'none', borderBottom: activeTab === tab ? `3px solid ${D.gold}` : '3px solid transparent', backgroundColor: 'transparent', color: activeTab === tab ? D.gold : D.muted, fontWeight: activeTab === tab ? 700 : 500, fontFamily: D.fontBody, cursor: 'pointer', fontSize: '0.9rem', marginBottom: '-2px', textTransform: 'capitalize', transition: 'all 0.2s' }}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* ── Flagged banner ── */}
            {project.flagged && (
                <div style={{ backgroundColor: 'rgba(217,79,79,0.08)', border: '1px solid rgba(217,79,79,0.3)', borderRadius: D.radius, padding: '14px 18px', marginBottom: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={D.red} strokeWidth="2"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>
                        <span style={{ color: D.red, fontWeight: 700, fontSize: '0.82rem' }}>This project has been flagged and deactivated</span>
                    </div>
                    <p style={{ margin: '0 0 4px', color: D.muted, fontSize: '0.82rem' }}>
                        <strong style={{ color: D.white }}>Reason:</strong> {project.flagReason}
                    </p>
                    <p style={{ margin: 0, color: D.muted2, fontSize: '0.78rem' }}>
                        Flagged by {project.flaggedByName} · {project.flaggedAt ? new Date(project.flaggedAt).toLocaleDateString('en-GB') : ''}
                    </p>
                </div>
            )}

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
                            <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: `1px dashed ${D.border}` }}>
                                <span style={{ fontWeight: 600, color: D.muted, fontSize: '0.85rem' }}>{r.label}</span>
                                <span style={{ color: D.white, fontSize: '0.88rem' }}>{r.value}</span>
                            </div>
                        ))}
                        {project.githubLink && (
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: `1px dashed ${D.border}` }}>
                                <span style={{ fontWeight: 600, color: D.muted, fontSize: '0.85rem' }}>GitHub</span>
                                <a href={project.githubLink} target="_blank" rel="noreferrer" style={{ color: D.gold, wordBreak: 'break-all', fontSize: '0.88rem' }}>{project.githubLink}</a>
                            </div>
                        )}
                        {project.demoVideoLink && (
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: `1px dashed ${D.border}` }}>
                                <span style={{ fontWeight: 600, color: D.muted, fontSize: '0.85rem' }}>Demo Video</span>
                                <a href={project.demoVideoLink} target="_blank" rel="noreferrer" style={{ color: D.gold, fontSize: '0.88rem' }}>Watch Demo ↗</a>
                            </div>
                        )}
                        {project.reportLink && (
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: `1px dashed ${D.border}` }}>
                                <span style={{ fontWeight: 600, color: D.muted, fontSize: '0.85rem' }}>Report</span>
                                <a href={project.reportLink} target="_blank" rel="noreferrer" style={{ color: D.gold, fontSize: '0.88rem' }}>View Report ↗</a>
                            </div>
                        )}

                        {/* ── Rating ── */}
                        <div style={{ padding: '16px 0', borderBottom: `1px dashed ${D.border}` }}>
                            <div style={{ fontWeight: 600, color: D.muted, marginBottom: '10px', fontSize: '0.85rem' }}>⭐ Instructor Rating</div>
                            {isAssignedInstructor ? (
                                <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <Stars value={myRating} interactive hovered={hoverRating} onHover={setHoverRating} onClick={handleRate} size="1.8em" />
                                        <span style={{ color: D.muted, fontSize: '0.85em' }}>
                                            {myRating > 0 ? `Your rating: ${myRating}/5` : 'Click to rate'}
                                        </span>
                                    </div>
                                    {displayRating && displayRating.count > 1 && (
                                        <div style={{ marginTop: '6px', color: D.muted2, fontSize: '0.8em' }}>
                                            Average across {displayRating.count} instructors: {displayRating.avg}/5
                                        </div>
                                    )}
                                </div>
                            ) : displayRating ? (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <Stars value={Math.round(displayRating.avg)} size="1.6em" />
                                    <span style={{ color: D.muted, fontSize: '0.88em' }}>{displayRating.avg}/5 ({displayRating.count} {displayRating.count === 1 ? 'rating' : 'ratings'})</span>
                                </div>
                            ) : (
                                <span style={{ color: D.muted2, fontStyle: 'italic', fontSize: '0.88em' }}>
                                    {(project.collaborators || []).some(c => c.role === 'Course Instructor')
                                        ? 'No rating submitted yet.'
                                        : 'No instructor assigned yet.'}
                                </span>
                            )}
                        </div>

                        {/* ── Project-level instructor feedback ── */}
                        {isMember && (
                            <div style={{ padding: '16px 0' }}>
                                <div style={{ fontWeight: 600, color: D.muted, marginBottom: '8px', fontSize: '0.85rem' }}>💬 Instructor Feedback</div>
                                {(project.instructorFeedback || []).length === 0 && !isAssignedInstructor ? (
                                    <span style={{ color: D.muted2, fontStyle: 'italic', fontSize: '0.88em' }}>
                                        {(project.collaborators || []).some(c => c.role === 'Course Instructor')
                                            ? 'No feedback yet.'
                                            : 'No instructor assigned yet.'}
                                    </span>
                                ) : (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                        {(project.instructorFeedback || []).map(fb => (
                                            <div key={fb.instructorEmail} style={{ padding: '12px', backgroundColor: D.black3, borderRadius: '14px', border: `1px solid rgba(201,168,76,0.2)` }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                                    <div style={{ fontWeight: 700, color: D.gold, fontSize: '0.82em', marginBottom: '6px' }}>{fb.instructorName}</div>
                                                    {isAssignedInstructor && fb.instructorEmail === user?.email && !editingProjFeedback && (
                                                        <button onClick={() => { setProjFeedbackDraft(fb.comment); setEditingProjFeedback(true); }} style={{ padding: '3px 8px', fontSize: '0.75em', backgroundColor: 'transparent', color: D.gold, border: '1px solid rgba(201,168,76,0.35)', borderRadius: '7px', cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>Edit</button>
                                                    )}
                                                </div>
                                                {isAssignedInstructor && fb.instructorEmail === user?.email && editingProjFeedback ? (
                                                    <div>
                                                        <textarea value={projFeedbackDraft} onChange={e => setProjFeedbackDraft(e.target.value)} rows={3} style={{ width: '100%', padding: '8px', borderRadius: '10px', border: `1px solid ${D.border}`, backgroundColor: D.black3, fontFamily: D.fontBody, fontSize: '0.85em', color: D.white, resize: 'vertical', boxSizing: 'border-box', outline: 'none' }} autoFocus />
                                                        <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
                                                            <button onClick={() => saveProjFeedback(projFeedbackDraft)} style={{ padding: '5px 12px', backgroundColor: D.gold, color: D.black, border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.8em' }}>Save</button>
                                                            <button onClick={() => saveProjFeedback('')} style={{ padding: '5px 12px', backgroundColor: 'transparent', color: D.red, border: `1px solid rgba(217,79,79,0.4)`, borderRadius: '8px', cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.8em' }}>Remove</button>
                                                            <button onClick={() => setEditingProjFeedback(false)} style={{ padding: '5px 10px', backgroundColor: 'transparent', color: D.muted, border: `1px solid ${D.border}`, borderRadius: '8px', cursor: 'pointer', fontFamily: D.fontBody, fontSize: '0.8em' }}>Cancel</button>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <p style={{ margin: 0, color: D.muted, fontSize: '0.88em', lineHeight: '1.5', whiteSpace: 'pre-wrap' }}>{fb.comment}</p>
                                                )}
                                            </div>
                                        ))}
                                        {isAssignedInstructor && !getMyProjFeedback() && !editingProjFeedback && (
                                            <button onClick={() => { setProjFeedbackDraft(''); setEditingProjFeedback(true); }} style={{ alignSelf: 'flex-start', padding: '7px 14px', backgroundColor: 'transparent', color: D.gold, border: '1px solid rgba(201,168,76,0.35)', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.82em' }}>+ Add Feedback</button>
                                        )}
                                        {isAssignedInstructor && !getMyProjFeedback() && editingProjFeedback && (
                                            <div style={{ padding: '12px', backgroundColor: D.black3, borderRadius: '14px', border: `1px solid rgba(201,168,76,0.2)` }}>
                                                <div style={{ fontWeight: 700, color: D.gold, fontSize: '0.82em', marginBottom: '6px' }}>{myInstructorName}</div>
                                                <textarea value={projFeedbackDraft} onChange={e => setProjFeedbackDraft(e.target.value)} rows={3} placeholder="Write your overall feedback…" style={{ width: '100%', padding: '8px', borderRadius: '10px', border: `1px solid ${D.border}`, backgroundColor: D.black3, fontFamily: D.fontBody, fontSize: '0.85em', color: D.white, resize: 'vertical', boxSizing: 'border-box', outline: 'none' }} autoFocus />
                                                <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
                                                    <button onClick={() => saveProjFeedback(projFeedbackDraft)} style={{ padding: '5px 12px', backgroundColor: D.gold, color: D.black, border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.8em' }}>Save</button>
                                                    <button onClick={() => setEditingProjFeedback(false)} style={{ padding: '5px 10px', backgroundColor: 'transparent', color: D.muted, border: `1px solid ${D.border}`, borderRadius: '8px', cursor: 'pointer', fontFamily: D.fontBody, fontSize: '0.8em' }}>Cancel</button>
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

            

            {/* ── Flag button ── */}
            {activeTab === 'overview' && canFlag && !readOnly && (
                <div style={{ marginTop: '8px' }}>
                    <button
                        onClick={() => setFlagModalOpen(true)}
                        style={{ width: '100%', padding: '11px', backgroundColor: 'transparent', color: D.red, border: `1px solid rgba(217,79,79,0.4)`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.88rem' }}
                        onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(217,79,79,0.08)'}
                        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                        🚩 Flag This Project
                    </button>
                </div>
            )}

            {/* ── Admin deactivate toggle ── */}
            {activeTab === 'overview' && isAdmin && !readOnly && (
                <div style={{ backgroundColor: D.black2, border: `1px solid ${D.border}`, borderRadius: D.radius, padding: '16px 20px', marginTop: '8px' }}>
                    <div style={{ marginBottom: '8px', fontSize: '0.72rem', fontWeight: 700, color: D.muted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Admin Controls</div>
                    <button
                        onClick={handleAdminToggleDeactivate}
                        style={{ padding: '9px 20px', backgroundColor: project.isDeactivated ? D.green : 'transparent', color: project.isDeactivated ? '#0C0C0C' : D.muted, border: `1px solid ${project.isDeactivated ? D.green : D.border}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.85rem' }}
                    >
                        {project.isDeactivated ? 'Activate Project' : 'Deactivate Project'}
                    </button>
                    <span style={{ marginLeft: '10px', fontSize: '0.78rem', color: D.muted2, fontStyle: 'italic' }}>Silent — no student notification</span>
                </div>
            )}

            {/* ════ TEAM ════ */}
            {activeTab === 'team' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div style={card}>
                        <h3 style={{ margin: '0 0 16px 0', fontFamily: D.fontDisplay, color: D.white, fontSize: '0.95rem', fontWeight: 600 }}>Project Members</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {/* Creator Row */}
                            {(() => {
                                const creatorData = getUserProfileData(ownerEmail);
                               return (
                                    <MemberRow 
                                        name={getUserName(ownerEmail)} 
                                        email={ownerEmail} 
                                        badge="Creator" 
                                        badgeColor={D.gold} 
                                        avatar={creatorData?.profileData?.profilePic}
                                        onClick={() => handleMemberClick(ownerEmail, 'Student')}
                                        theme={D}
                                    />
                                );
                            })()}

                            {project.collaborators.length === 0
                                ? <p style={{ color: D.muted2, fontSize: '0.88em', textAlign: 'center', margin: '8px 0', fontStyle: 'italic' }}>No collaborators yet.</p>
                                : project.collaborators.map(c => {
                                    const cData = getUserProfileData(c.email);
                                   return (
                                        <MemberRow 
                                            key={c.email} 
                                            name={c.name} 
                                            email={c.email}
                                            badge={c.role}
                                            badgeColor={c.role === 'Course Instructor' ? D.gold : D.green}
                                            avatar={cData?.profileData?.profilePic}
                                            onClick={() => handleMemberClick(c.email, c.role)}
                                            theme={D}
                                            action={isCreator && !readOnly && c.role !== 'Course Instructor'
                                                ? <button onClick={() => handleRemoveCollaborator(c.email)} style={{ padding: '4px 10px', fontSize: '0.78em', borderRadius: '8px', border: `1px solid rgba(217,79,79,0.4)`, backgroundColor: 'transparent', color: D.red, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>Remove</button>
                                                : null}
                                        />
                                    );
                                })
                            }
                        </div>
                    </div>

                   {isCreator && !readOnly && (
                        <div style={card}>
                            <h3 style={{ margin: '0 0 6px 0', fontFamily: D.fontDisplay, color: D.white, fontSize: '0.95rem', fontWeight: 600 }}>Invite People</h3><p style={{ color: D.muted, fontSize: '0.85em', margin: '0 0 14px 0' }}>
                                {isBachelor ? 'Search for a course instructor linked to Bachelor Project.' : 'Search for students or instructors linked to this course.'}
                            </p>
                            <input type="text" placeholder="Search by name or email…" value={searchQuery} onChange={e => handleSearch(e.target.value)} style={{ ...inputStyle, marginBottom: '10px' }} />
                            {searchResults.length > 0 && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    {searchResults.map(u => {
                                        const st   = getInviteStatus(u.email);
                                        const name = u.firstName && u.lastName ? `${u.firstName} ${u.lastName}` : u.email;
                                        return (
                                            <div key={u.email} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', backgroundColor: D.black3, borderRadius: D.radius, border: `1px solid ${D.border}` }}>
                                                <div>
                                                    <div style={{ fontWeight: 600, color: D.white, fontSize: '0.9em' }}>{name}</div>
                                                    <div style={{ color: D.muted, fontSize: '0.8em' }}>{u.email} · {u.role}</div>
                                                </div>
                                                {st === 'added'
                                                    ? <span style={{ fontSize: '0.78em', color: D.green, fontWeight: 700 }}>Already Added</span>
                                                    : st === 'pending'
                                                        ? <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                                            <span style={{ fontSize: '0.78em', color: D.gold, fontWeight: 700 }}>Invitation Sent</span>
                                                            <button onClick={() => handleCancelInvite(u.email)} style={{ padding: '4px 10px', fontSize: '0.78em', borderRadius: '8px', border: `1px solid rgba(217,79,79,0.4)`, backgroundColor: 'transparent', color: D.red, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>Cancel</button>
                                                          </div>
                                                        : <button onClick={() => handleSendInvite(u)} style={{ padding: '6px 14px', fontSize: '0.82em', borderRadius: D.radius, border: 'none', backgroundColor: D.gold, color: D.black, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>Invite</button>
                                                }
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                            {searchQuery.trim() && searchResults.length === 0 && <p style={{ color: D.muted2, fontSize: '0.88em', textAlign: 'center', fontStyle: 'italic' }}>No matching users found.</p>}
                        </div>
                    )}

                   {isCreator && !readOnly && (
                        <div style={card}>
                            <h3 style={{ margin: '0 0 16px 0', fontFamily: D.fontDisplay, color: D.white, fontSize: '0.95rem', fontWeight: 600 }}>Invitation Status</h3>{project.invitations.length === 0
                                ? <p style={{ color: D.muted2, fontSize: '0.88em', textAlign: 'center', fontStyle: 'italic' }}>No invitations sent yet.</p>
                                : (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        {project.invitations.map(inv => {
                                            const sc = INV_STATUS_COLORS[inv.status] || INV_STATUS_COLORS.Pending;
                                            return (
                                                <div key={inv.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', backgroundColor: D.black3, borderRadius: D.radius, border: `1px solid ${D.border}` }}>
                                                    <div>
                                                        <div style={{ fontWeight: 600, color: D.white, fontSize: '0.9em' }}>{inv.toName}</div>
                                                        <div style={{ color: D.muted, fontSize: '0.8em' }}>{inv.toEmail} · {inv.toRole}</div>
                                                    </div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                        <span style={{ fontSize: '0.78em', backgroundColor: sc.bg, color: sc.color, padding: '3px 10px', borderRadius: '8px', fontWeight: 700 }}>
                                                            {inv.status === 'Pending' ? 'No Reply' : inv.status}
                                                        </span>
                                                        {inv.status === 'Pending' && (
                                                            <button onClick={() => handleCancelInvite(inv.toEmail)} style={{ padding: '4px 10px', fontSize: '0.78em', borderRadius: '8px', border: `1px solid rgba(217,79,79,0.4)`, backgroundColor: 'transparent', color: D.red, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>Cancel</button>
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
                    {isCreator && !readOnly && (
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '18px' }}>
                            <button onClick={openCreateTask} style={{ padding: '9px 20px', backgroundColor: D.gold, color: D.black, border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.85rem' }}>
                                + Add New Task
                            </button>
                        </div>
                    )}
                    {sorted.length === 0
                        ? <div style={{ textAlign: 'center', padding: '60px 20px', color: D.muted2, ...card, fontStyle: 'italic' }}><p style={{ margin: 0 }}>No tasks yet.{isCreator ? ' Add one above.' : ''}</p></div>
                        : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                {sorted.map((task, idx) => {
                                    const sc           = STATUS_COLORS[task.status] || STATUS_COLORS.Pending;
                                    const assignedName = task.assignedTo ? getUserName(task.assignedTo) : null;
                                    const canEditStatus = isCreator || (isCollaborator && task.assignedTo === user?.email);
                                    const myComment    = isAssignedInstructor ? getMyTaskComment(task) : null;
                                    const isEditingThis = editingTaskFeedback === task.id;

                                    return (
                                        <div key={task.id} style={{ backgroundColor: D.black2, borderRadius: D.radius, padding: '16px 20px', border: `1px solid ${D.border}`, boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                                                <div style={{ flex: 1 }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                                                        <span style={{ fontSize: '0.72em', color: D.muted2, fontWeight: 700 }}>#{idx + 1}</span>
                                                        <span style={{ fontWeight: 600, color: D.white, fontSize: '0.95rem' }}>{task.title}</span>
                                                    </div>
                                                    <p style={{ margin: '0 0 8px 0', color: D.muted, fontSize: '0.87em' }}>{task.description}</p>
                                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', fontSize: '0.82em', color: D.muted2 }}>
                                                        {!isBachelor && assignedName && <span>👤 {assignedName}</span>}
                                                        <span>📅 {task.deadline}</span>
                                                    </div>
                                                </div>
                                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px', flexShrink: 0 }}>
                                                    {canEditStatus
                                                        ? <select value={task.status} onChange={e => handleStatusChange(task.id, e.target.value)} style={{ padding: '4px 8px', borderRadius: '8px', border: `1px solid ${sc.color}`, backgroundColor: sc.bg, color: sc.color, fontFamily: D.fontBody, fontWeight: 700, fontSize: '0.78em', cursor: 'pointer', outline: 'none' }}>
                                                            <option value="Pending">Pending</option>
                                                            <option value="Postponed">Postponed</option>
                                                            <option value="Completed">Completed</option>
                                                          </select>
                                                        : <span style={{ fontSize: '0.78em', backgroundColor: sc.bg, color: sc.color, padding: '3px 10px', borderRadius: '8px', fontWeight: 700 }}>{task.status}</span>
                                                    }
                                                  {isCreator && !readOnly && (
                                                        <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                                                            <button onClick={() => handleMoveTask(task.id, 'up')} disabled={idx === 0} style={{ padding: '3px 7px', border: `1px solid ${D.border}`, borderRadius: '6px', backgroundColor: D.black3, color: idx === 0 ? D.muted2 : D.muted, cursor: idx === 0 ? 'default' : 'pointer', fontSize: '0.8em', fontFamily: D.fontBody }}>↑</button>
                                                            <button onClick={() => handleMoveTask(task.id, 'down')} disabled={idx === sorted.length - 1} style={{ padding: '3px 7px', border: `1px solid ${D.border}`, borderRadius: '6px', backgroundColor: D.black3, color: idx === sorted.length - 1 ? D.muted2 : D.muted, cursor: idx === sorted.length - 1 ? 'default' : 'pointer', fontSize: '0.8em', fontFamily: D.fontBody }}>↓</button>
                                                            <button onClick={() => openEditTask(task)} style={{ padding: '3px 8px', border: `1px solid rgba(201,168,76,0.35)`, borderRadius: '6px', backgroundColor: 'transparent', color: D.gold, cursor: 'pointer', fontWeight: 700, fontSize: '0.78em', fontFamily: D.fontBody }}>Edit</button>
                                                            <button onClick={() => setConfirmDeleteTaskId(task.id)} style={{ padding: '3px 8px', border: `1px solid rgba(217,79,79,0.4)`, borderRadius: '6px', backgroundColor: 'transparent', color: D.red, cursor: 'pointer', fontWeight: 700, fontSize: '0.78em', fontFamily: D.fontBody }}>Del</button>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* ── Instructor feedback on this task ── */}
                                            {isMember && (
                                                <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: `1px dashed ${D.border}` }}>
                                                    {(task.instructorComments || []).filter(c => c.instructorEmail !== user?.email).map(c => (
                                                        <div key={c.instructorEmail} style={{ marginBottom: '8px', padding: '8px 10px', backgroundColor: D.black3, borderRadius: '10px', border: `1px solid rgba(201,168,76,0.15)` }}>
                                                            <div style={{ fontWeight: 700, color: D.gold, fontSize: '0.78em', marginBottom: '3px' }}>{c.instructorName}</div>
                                                            <p style={{ margin: 0, color: D.muted, fontSize: '0.85em', lineHeight: '1.4', whiteSpace: 'pre-wrap' }}>{c.comment}</p>
                                                        </div>
                                                    ))}

                                                    {isAssignedInstructor && (
                                                        isEditingThis ? (
                                                            <div style={{ padding: '8px 10px', backgroundColor: D.black3, borderRadius: '10px', border: `1px solid rgba(201,168,76,0.2)` }}>
                                                                <div style={{ fontWeight: 700, color: D.gold, fontSize: '0.78em', marginBottom: '5px' }}>{myInstructorName}</div>
                                                                <textarea value={taskFeedbackDraft} onChange={e => setTaskFeedbackDraft(e.target.value)} rows={2} placeholder="Write your feedback on this task…" style={{ width: '100%', padding: '7px', borderRadius: '8px', border: `1px solid ${D.border}`, backgroundColor: D.black3, fontFamily: D.fontBody, fontSize: '0.83em', color: D.white, resize: 'vertical', boxSizing: 'border-box', outline: 'none' }} autoFocus />
                                                                <div style={{ display: 'flex', gap: '6px', marginTop: '5px' }}>
                                                                    <button onClick={() => saveTaskComment(task.id, taskFeedbackDraft)} style={{ padding: '4px 10px', backgroundColor: D.gold, color: D.black, border: 'none', borderRadius: '7px', cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.78em' }}>Save</button>
                                                                    {myComment && <button onClick={() => saveTaskComment(task.id, '')} style={{ padding: '4px 10px', backgroundColor: 'transparent', color: D.red, border: `1px solid rgba(217,79,79,0.4)`, borderRadius: '7px', cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.78em' }}>Remove</button>}
                                                                    <button onClick={() => { setEditingTaskFeedback(null); setTaskFeedbackDraft(''); }} style={{ padding: '4px 8px', backgroundColor: 'transparent', color: D.muted, border: `1px solid ${D.border}`, borderRadius: '7px', cursor: 'pointer', fontFamily: D.fontBody, fontSize: '0.78em' }}>Cancel</button>
                                                                </div>
                                                            </div>
                                                        ) : myComment ? (
                                                            <div style={{ padding: '8px 10px', backgroundColor: D.black3, borderRadius: '10px', border: `1px solid rgba(201,168,76,0.2)` }}>
                                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3px' }}>
                                                                    <span style={{ fontWeight: 700, color: D.gold, fontSize: '0.78em' }}>{myInstructorName} (you)</span>
                                                                    <button onClick={() => { setEditingTaskFeedback(task.id); setTaskFeedbackDraft(myComment.comment); }} style={{ padding: '2px 8px', fontSize: '0.72em', backgroundColor: 'transparent', color: D.gold, border: '1px solid rgba(201,168,76,0.35)', borderRadius: '5px', cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>Edit</button>
                                                                </div>
                                                                <p style={{ margin: 0, color: D.muted, fontSize: '0.85em', lineHeight: '1.4', whiteSpace: 'pre-wrap' }}>{myComment.comment}</p>
                                                            </div>
                                                        ) : (
                                                            <button onClick={() => { setEditingTaskFeedback(task.id); setTaskFeedbackDraft(''); }} style={{ padding: '4px 10px', fontSize: '0.78em', backgroundColor: 'transparent', color: D.gold, border: '1px solid rgba(201,168,76,0.35)', borderRadius: '7px', cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>
                                                                + Add Feedback
                                                            </button>
                                                        )
                                                    )}

                                                    {!isAssignedInstructor && (task.instructorComments || []).length === 0 && (
                                                        <span style={{ color: D.muted2, fontSize: '0.82em', fontStyle: 'italic' }}>No instructor feedback yet.</span>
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
                        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                            <div style={{ backgroundColor: D.black2, border: `1px solid ${D.border}`, borderTop: `3px solid ${D.gold}`, padding: '30px', borderRadius: D.radiusLg, width: '90%', maxWidth: '480px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.5)', boxSizing: 'border-box' }}>
                                <h3 style={{ margin: '0 0 20px 0', fontFamily: D.fontDisplay, color: D.white, fontWeight: 700 }}>{editingTask ? 'Edit Task' : 'New Task'}</h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.72rem', fontWeight: 700, color: D.muted, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Task Title *</label>
                                        <input type="text" value={taskForm.title} onChange={e => setTaskForm({ ...taskForm, title: e.target.value })} placeholder="e.g. Build login page" style={inputStyle} />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.72rem', fontWeight: 700, color: D.muted, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Short Description *</label>
                                        <input type="text" value={taskForm.description} onChange={e => setTaskForm({ ...taskForm, description: e.target.value })} placeholder="One-line description" style={inputStyle} />
                                    </div>
                                    {!isBachelor && (
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.72rem', fontWeight: 700, color: D.muted, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Assigned Collaborator</label>
                                            <select value={taskForm.assignedTo} onChange={e => setTaskForm({ ...taskForm, assignedTo: e.target.value })} style={{ ...inputStyle, cursor: 'pointer', appearance: 'none' }}>
                                                <option value="">— Unassigned —</option>
                                                {studentCollabs.map(c => <option key={c.email} value={c.email}>{c.name} ({c.email})</option>)}
                                            </select>
                                        </div>
                                    )}
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.72rem', fontWeight: 700, color: D.muted, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Status</label>
                                        <select value={taskForm.status} onChange={e => setTaskForm({ ...taskForm, status: e.target.value })} style={{ ...inputStyle, cursor: 'pointer', appearance: 'none' }}>
                                            <option value="Pending">Pending</option>
                                            <option value="Postponed">Postponed</option>
                                            <option value="Completed">Completed</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.72rem', fontWeight: 700, color: D.muted, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Deadline *</label>
                                        <input type="date" value={taskForm.deadline} onChange={e => setTaskForm({ ...taskForm, deadline: e.target.value })} style={{ ...inputStyle, colorScheme: 'dark' }} />
                                    </div>
                                    {taskFormError && (
                                        <div style={{ backgroundColor: 'rgba(217,79,79,0.1)', border: '1px solid rgba(217,79,79,0.3)', color: D.red, padding: '10px 14px', borderRadius: D.radius, fontWeight: 600, fontSize: '0.85em' }}>
                                            {taskFormError}
                                        </div>
                                    )}
                                    <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
                                        <button onClick={() => { setIsTaskFormOpen(false); setEditingTask(null); }} style={{ flex: 1, padding: '12px', backgroundColor: 'transparent', color: D.white, border: `1px solid ${D.border}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 500, fontFamily: D.fontBody, fontSize: '0.88rem' }}>Cancel</button>
                                        <button onClick={handleTaskSubmit} style={{ flex: 1, padding: '12px', backgroundColor: D.gold, color: D.black, border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.88rem' }}>{editingTask ? 'Save Changes' : 'Create Task'}</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Delete Task Confirm */}
                    {confirmDeleteTaskId && (
                        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
                            <div style={{ backgroundColor: D.black2, border: `1px solid ${D.border}`, padding: '32px', borderRadius: D.radiusLg, width: '90%', maxWidth: '360px', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}>
                                <h3 style={{ margin: '0 0 10px 0', fontFamily: D.fontDisplay, color: D.white, fontWeight: 700 }}>Delete Task?</h3>
                                <p style={{ color: D.muted, fontSize: '0.9em', lineHeight: '1.5', marginBottom: '24px' }}>This will permanently remove the task and all its feedback.</p>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <button onClick={() => setConfirmDeleteTaskId(null)} style={{ flex: 1, padding: '11px', backgroundColor: 'transparent', color: D.white, border: `1px solid ${D.border}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 600, fontFamily: D.fontBody, fontSize: '0.88rem' }}>Cancel</button>
                                    <button onClick={() => handleDeleteTask(confirmDeleteTaskId)} style={{ flex: 1, padding: '11px', backgroundColor: D.red, color: D.white, border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.88rem' }}>Delete</button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* ════ DRAFTS (Bachelor Project, members only) ════ */}
            {activeTab === 'drafts' && isBachelor && isMember && (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

        {/* Submit button — creator only */}
        {isCreator && !readOnly && (
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                    onClick={() => { setIsThesisModalOpen(true); setThesisFile(null); setThesisFileName(''); setThesisError(''); }}
                    style={{ padding: '9px 20px', backgroundColor: D.gold, color: D.black, border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.85rem' }}
                >
                    + Submit Thesis Draft
                </button>
            </div>
        )}

        {(project.thesisDrafts || []).length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: D.muted2, ...card, fontStyle: 'italic' }}>
                <p style={{ margin: 0 }}>No thesis drafts submitted yet.</p>
            </div>
        ) : (
            (project.thesisDrafts || []).map(draft => {
                const myDraftComment = isAssignedInstructor ? getMyDraftComment(draft) : null;
                const isEditingDraft = editingDraftFeedback === draft.id;

                return (
                    <div key={draft.id} style={{ ...card, border: draft.isFinal ? `1px solid rgba(76,175,118,0.4)` : `1px solid ${D.border}` }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <span style={{ fontSize: '1.2em' }}>{draft.isFinal ? '⭐' : '📄'}</span>
                                <div>
                                    <div style={{ fontWeight: 600, color: D.white, fontSize: '0.95em' }}>{draft.name}</div>
                                    <div style={{ display: 'flex', gap: '6px', marginTop: '4px', flexWrap: 'wrap', alignItems: 'center' }}>
                                        {draft.isFinal && (
                                            <span style={{ fontSize: '0.72em', backgroundColor: 'rgba(76,175,118,0.12)', color: D.green, padding: '2px 8px', borderRadius: '6px', fontWeight: 700 }}>✓ Final Draft</span>
                                        )}
                                        {draft.submittedAt && (
                                            <span style={{ fontSize: '0.72em', color: D.muted2 }}>
                                                {new Date(draft.submittedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Action buttons */}
                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexShrink: 0 }}>
                                {/* Set as final — creator only */}
                                {isCreator && !readOnly && !draft.isFinal && (
                                    <button
                                        onClick={() => handleSetFinalDraft(draft.id)}
                                        style={{ padding: '5px 12px', fontSize: '0.75em', backgroundColor: 'rgba(76,175,118,0.08)', color: D.green, border: '1px solid rgba(76,175,118,0.3)', borderRadius: '8px', cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}
                                    >
                                        Set as Final
                                    </button>
                                )}
                                {/* Download */}
                                {(isCreator || isAssignedInstructor) && draft.data && (
                                    <button
                                        onClick={() => { const l = document.createElement('a'); l.href = draft.data; l.download = draft.name; document.body.appendChild(l); l.click(); document.body.removeChild(l); }}
                                        style={{ padding: '5px 12px', fontSize: '0.75em', backgroundColor: 'rgba(76,175,118,0.08)', color: D.green, border: '1px solid rgba(76,175,118,0.3)', borderRadius: '8px', cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}
                                    >
                                        ↓ Download
                                    </button>
                                )}
                                {/* Delete — creator only */}
                                {isCreator && !readOnly && (
                                    <button
                                        onClick={() => handleDeleteDraft(draft.id)}
                                        style={{ padding: '5px 10px', fontSize: '0.75em', backgroundColor: 'transparent', color: D.red, border: `1px solid rgba(217,79,79,0.3)`, borderRadius: '8px', cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}
                                    >
                                        Delete
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Instructor feedback on this draft */}
                        <div style={{ paddingTop: '12px', borderTop: `1px dashed ${D.border}` }}>
                            <div style={{ fontWeight: 600, color: D.muted, fontSize: '0.82em', marginBottom: '8px' }}>💬 Instructor Feedback</div>

                            {(draft.instructorComments || []).filter(c => c.instructorEmail !== user?.email).map(c => (
                                <div key={c.instructorEmail} style={{ marginBottom: '8px', padding: '8px 10px', backgroundColor: D.black3, borderRadius: '10px', border: `1px solid rgba(201,168,76,0.15)` }}>
                                    <div style={{ fontWeight: 700, color: D.gold, fontSize: '0.78em', marginBottom: '3px' }}>{c.instructorName}</div>
                                    <p style={{ margin: 0, color: D.muted, fontSize: '0.85em', lineHeight: '1.4', whiteSpace: 'pre-wrap' }}>{c.comment}</p>
                                </div>
                            ))}

                            {isAssignedInstructor && (
                                isEditingDraft ? (
                                    <div style={{ padding: '8px 10px', backgroundColor: D.black3, borderRadius: '10px', border: `1px solid rgba(201,168,76,0.2)` }}>
                                        <div style={{ fontWeight: 700, color: D.gold, fontSize: '0.78em', marginBottom: '5px' }}>{myInstructorName} (you)</div>
                                        <textarea value={draftFeedbackDraft} onChange={e => setDraftFeedbackDraft(e.target.value)} rows={3} placeholder="Write your feedback on this draft…" style={{ width: '100%', padding: '7px', borderRadius: '8px', border: `1px solid ${D.border}`, backgroundColor: D.black3, fontFamily: D.fontBody, fontSize: '0.83em', color: D.white, resize: 'vertical', boxSizing: 'border-box', outline: 'none' }} autoFocus />
                                        <div style={{ display: 'flex', gap: '6px', marginTop: '5px' }}>
                                            <button onClick={() => saveDraftComment(draft.id, draftFeedbackDraft)} style={{ padding: '4px 10px', backgroundColor: D.gold, color: D.black, border: 'none', borderRadius: '7px', cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.78em' }}>Save</button>
                                            {myDraftComment && <button onClick={() => saveDraftComment(draft.id, '')} style={{ padding: '4px 10px', backgroundColor: 'transparent', color: D.red, border: `1px solid rgba(217,79,79,0.4)`, borderRadius: '7px', cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.78em' }}>Remove</button>}
                                            <button onClick={() => { setEditingDraftFeedback(null); setDraftFeedbackDraft(''); }} style={{ padding: '4px 8px', backgroundColor: 'transparent', color: D.muted, border: `1px solid ${D.border}`, borderRadius: '7px', cursor: 'pointer', fontFamily: D.fontBody, fontSize: '0.78em' }}>Cancel</button>
                                        </div>
                                    </div>
                                ) : myDraftComment ? (
                                    <div style={{ padding: '8px 10px', backgroundColor: D.black3, borderRadius: '10px', border: `1px solid rgba(201,168,76,0.2)` }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3px' }}>
                                            <span style={{ fontWeight: 700, color: D.gold, fontSize: '0.78em' }}>{myInstructorName} (you)</span>
                                            <button onClick={() => { setEditingDraftFeedback(draft.id); setDraftFeedbackDraft(myDraftComment.comment); }} style={{ padding: '2px 8px', fontSize: '0.72em', backgroundColor: 'transparent', color: D.gold, border: '1px solid rgba(201,168,76,0.35)', borderRadius: '5px', cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>Edit</button>
                                        </div>
                                        <p style={{ margin: 0, color: D.muted, fontSize: '0.85em', lineHeight: '1.4', whiteSpace: 'pre-wrap' }}>{myDraftComment.comment}</p>
                                    </div>
                                ) : (
                                    <button onClick={() => { setEditingDraftFeedback(draft.id); setDraftFeedbackDraft(''); }} style={{ padding: '4px 10px', fontSize: '0.78em', backgroundColor: 'transparent', color: D.gold, border: '1px solid rgba(201,168,76,0.35)', borderRadius: '7px', cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>
                                        + Add Feedback
                                    </button>
                                )
                            )}

                            {!isAssignedInstructor && (draft.instructorComments || []).length === 0 && (
                                <span style={{ color: D.muted2, fontSize: '0.82em', fontStyle: 'italic' }}>No feedback on this draft yet.</span>
                            )}
                        </div>
                    </div>
                );
            })
        )}

        {/* ── Submit Thesis Modal ── */}
        {isThesisModalOpen && (
            <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                <div style={{ backgroundColor: D.black2, border: `1px solid ${D.border}`, borderTop: `3px solid ${D.gold}`, padding: '30px', borderRadius: D.radiusLg, width: '90%', maxWidth: '480px', boxShadow: '0 20px 60px rgba(0,0,0,0.5)', boxSizing: 'border-box' }}>
                    <h3 style={{ margin: '0 0 6px', fontFamily: D.fontDisplay, color: D.white, fontWeight: 700 }}>Submit Thesis Draft</h3>
                    <p style={{ margin: '0 0 22px', color: D.muted, fontSize: '0.85rem', lineHeight: 1.5 }}>Attach your thesis file. You can submit multiple drafts and mark one as final.</p>

                    {/* Custom name */}
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.72rem', fontWeight: 700, color: D.muted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Draft Name (optional)</label>
                    <input
                        type="text"
                        value={thesisFileName}
                        onChange={e => setThesisFileName(e.target.value)}
                        placeholder="e.g. Chapter 3 Revision, Final Submission…"
                        style={{ ...inputStyle, marginBottom: '18px' }}
                    />

                    {/* File picker */}
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.72rem', fontWeight: 700, color: D.muted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Attach File *</label>
                    <div
                        onClick={() => document.getElementById('thesisFileInput').click()}
                        style={{ border: `2px dashed ${thesisFile ? D.green : D.border}`, borderRadius: D.radius, padding: '24px', textAlign: 'center', cursor: 'pointer', backgroundColor: D.black3, transition: 'border-color 0.2s', marginBottom: '8px' }}
                        onMouseEnter={e => e.currentTarget.style.borderColor = D.gold}
                        onMouseLeave={e => e.currentTarget.style.borderColor = thesisFile ? D.green : D.border}
                    >
                        {thesisFile ? (
                            <div>
                                <div style={{ fontSize: '1.5em', marginBottom: '6px' }}>📄</div>
                                <div style={{ color: D.green, fontWeight: 700, fontSize: '0.88rem' }}>{thesisFile.name}</div>
                                <div style={{ color: D.muted2, fontSize: '0.78rem', marginTop: '3px' }}>
                                    {(thesisFile.size / (1024 * 1024)).toFixed(2)} MB
                                </div>
                            </div>
                        ) : (
                            <div>
                                <div style={{ fontSize: '1.5em', marginBottom: '6px' }}>📎</div>
                                <div style={{ color: D.muted, fontSize: '0.88rem' }}>Click to attach a file</div>
                                <div style={{ color: D.muted2, fontSize: '0.78rem', marginTop: '3px' }}>PDF, DOCX, or any document format</div>
                            </div>
                        )}
                    </div>
                    <input
                        id="thesisFileInput"
                        type="file"
                        accept=".pdf,.doc,.docx,.txt,.zip"
                        style={{ display: 'none' }}
                        onChange={e => { const f = e.target.files[0]; if (f) { setThesisFile(f); setThesisError(''); } }}
                    />

                    {thesisError && (
                        <div style={{ color: D.red, fontSize: '0.82rem', marginTop: '6px', fontWeight: 600, marginBottom: '8px' }}>{thesisError}</div>
                    )}

                    {/* Buttons — cancel left, submit right */}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '24px' }}>
                        <button
                            onClick={() => { setIsThesisModalOpen(false); setThesisFile(null); setThesisFileName(''); setThesisError(''); }}
                            style={{ padding: '10px 20px', backgroundColor: 'transparent', color: D.muted, border: `1px solid ${D.border}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 600, fontFamily: D.fontBody, fontSize: '0.88rem' }}
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleThesisSubmit}
                            disabled={thesisSubmitting}
                            style={{ padding: '10px 22px', backgroundColor: thesisSubmitting ? D.muted2 : D.gold, color: D.black, border: 'none', borderRadius: D.radius, cursor: thesisSubmitting ? 'default' : 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.88rem' }}
                        >
                            {thesisSubmitting ? 'Submitting…' : 'Submit Draft'}
                        </button>
                    </div>
                </div>
            </div>
        )}
    </div>
)}
      

       {/* ── Flag Modal ── */}
        {flagModalOpen && (
            <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                <div style={{ backgroundColor: D.black2, border: `1px solid ${D.border}`, borderTop: `3px solid ${D.red}`, padding: '30px', borderRadius: D.radiusLg, width: '90%', maxWidth: '480px', boxShadow: '0 20px 60px rgba(0,0,0,0.5)', boxSizing: 'border-box' }}>
                    <h3 style={{ margin: '0 0 6px', fontFamily: D.fontDisplay, color: D.white, fontWeight: 700 }}>Flag This Project</h3>
                    <p style={{ margin: '0 0 18px', color: D.muted, fontSize: '0.85rem', lineHeight: 1.5 }}>The project will be deactivated and the student will be notified.</p>
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.72rem', fontWeight: 700, color: D.muted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Flag Reason *</label>
                    <textarea
                        value={flagReason}
                        onChange={e => { setFlagReason(e.target.value); setFlagError(''); }}
                        rows={4}
                        placeholder="Explain why this project is being flagged…"
                        style={{ width: '100%', padding: '10px 12px', borderRadius: '12px', border: `1px solid ${flagError ? D.red : D.border}`, backgroundColor: D.black3, fontFamily: D.fontBody, fontSize: '0.88rem', color: D.white, resize: 'vertical', boxSizing: 'border-box', outline: 'none' }}
                    />
                    {flagError && <div style={{ color: D.red, fontSize: '0.82rem', marginTop: '6px', fontWeight: 600 }}>{flagError}</div>}
                    <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                        <button onClick={() => { setFlagModalOpen(false); setFlagReason(''); setFlagError(''); }} style={{ flex: 1, padding: '11px', backgroundColor: 'transparent', color: D.white, border: `1px solid ${D.border}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 600, fontFamily: D.fontBody, fontSize: '0.88rem' }}>Cancel</button>
                        <button onClick={handleFlag} style={{ flex: 1, padding: '11px', backgroundColor: D.red, color: D.white, border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.88rem' }}>Confirm Flag</button>
                    </div>
                </div>
            </div>
        )}

        

        {/* ── Edit Project Modal ── */}
        {isEditOpen && (
            <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                <div style={{ backgroundColor: D.black2, border: `1px solid ${D.border}`, borderTop: `3px solid ${D.gold}`, padding: '30px', borderRadius: D.radiusLg, width: '90%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.5)', boxSizing: 'border-box' }}>
                    <h3 style={{ margin: '0 0 20px 0', fontFamily: D.fontDisplay, color: D.white, fontWeight: 700 }}>Edit Project</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.72rem', fontWeight: 700, color: D.muted, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Project Title *</label>
                            <input type="text" value={editForm.title} onChange={e => setEditForm({ ...editForm, title: e.target.value })} style={inputStyle} />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.72rem', fontWeight: 700, color: D.muted, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Programming Languages</label>
                            <input type="text" value={editForm.programmingLanguages} onChange={e => setEditForm({ ...editForm, programmingLanguages: e.target.value })} placeholder="e.g. Python, React" style={inputStyle} />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.72rem', fontWeight: 700, color: D.muted, letterSpacing: '0.05em', textTransform: 'uppercase' }}>GitHub Link</label>
                            <input type="text" value={editForm.githubLink} onChange={e => setEditForm({ ...editForm, githubLink: e.target.value })} placeholder="https://github.com/..." style={inputStyle} />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.72rem', fontWeight: 700, color: D.muted, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Demo Video Link</label>
                            <input type="text" value={editForm.demoVideoLink} onChange={e => setEditForm({ ...editForm, demoVideoLink: e.target.value })} placeholder="https://youtube.com/..." style={inputStyle} />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.72rem', fontWeight: 700, color: D.muted, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Project Report Link</label>
                            <input type="text" value={editForm.reportLink} onChange={e => setEditForm({ ...editForm, reportLink: e.target.value })} placeholder="https://drive.google.com/..." style={inputStyle} />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.72rem', fontWeight: 700, color: D.muted, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Visibility</label>
                            <select value={editForm.visibility} onChange={e => setEditForm({ ...editForm, visibility: e.target.value })} style={{ ...inputStyle, cursor: 'pointer', appearance: 'none' }}>
                                <option value="public">Public — visible to everyone</option>
                                <option value="private">Private — only visible to you</option>
                            </select>
                        </div>
                        <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
                            <button onClick={() => setIsEditOpen(false)} style={{ flex: 1, padding: '12px', backgroundColor: 'transparent', color: D.white, border: `1px solid ${D.border}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 500, fontFamily: D.fontBody, fontSize: '0.88rem' }}>Cancel</button>
                            <button onClick={saveEditModal} style={{ flex: 1, padding: '12px', backgroundColor: D.gold, color: D.black, border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.88rem' }}>Save Changes</button>
                        </div>
                    </div>
                </div>
            </div>
        )}
    </div>
    );
}

function MemberRow({ name, email, badge, badgeColor, action, avatar, onClick, theme }) {
    const bg = theme?.black3 || '#1C1C1C';
    const bgHover = theme?.black2 || '#252525';
    const border = theme?.border || '#303030';
    const white = theme?.white || '#F9F6EE';
    const muted = theme?.muted || '#888070';

    return (
        <div 
            onClick={onClick}
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', backgroundColor: bg, borderRadius: '14px', border: `1px solid ${border}`, cursor: onClick ? 'pointer' : 'default', transition: 'all 0.2s' }}
            onMouseEnter={e => { if (onClick) { e.currentTarget.style.borderColor = badgeColor; e.currentTarget.style.backgroundColor = bgHover; } }}
            onMouseLeave={e => { if (onClick) { e.currentTarget.style.borderColor = border; e.currentTarget.style.backgroundColor = bg; } }}
        >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: `${badgeColor}15`, border: `1px solid ${badgeColor}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: badgeColor, flexShrink: 0, overflow: 'hidden' }}>
                    {avatar
                        ? <img src={avatar} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        : <span style={{ fontWeight: 700, fontSize: '1rem' }}>{name.charAt(0).toUpperCase()}</span>
                    }
                </div>
                <div>
                    <div style={{ fontWeight: 600, color: white, fontSize: '0.9em' }}>{name}</div>
                    <div style={{ color: muted, fontSize: '0.8em' }}>{email}</div>
                </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '0.75em', backgroundColor: `${badgeColor}18`, color: badgeColor, padding: '3px 10px', borderRadius: '8px', fontWeight: 700 }}>{badge}</span>
                {action && <div onClick={e => e.stopPropagation()}>{action}</div>}
            </div>
        </div>
    );
}

export default ProjectDetail;
