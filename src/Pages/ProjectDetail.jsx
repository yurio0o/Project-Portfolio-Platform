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

function ProjectDetail({ projectId, ownerEmail, user, onBack }) {
    const [project, setProject]           = useState(null);
    const [activeTab, setActiveTab]       = useState('overview');
    const [successMsg, setSuccessMsg]     = useState('');

    // Team tab
    const [searchQuery, setSearchQuery]   = useState('');
    const [searchResults, setSearchResults] = useState([]);

    // Task tab
    const [isTaskFormOpen, setIsTaskFormOpen]   = useState(false);
    const [editingTask, setEditingTask]         = useState(null);
    const [taskForm, setTaskForm]               = useState({ title: '', description: '', assignedTo: '', status: 'Pending', deadline: '' });
    const [taskFormError, setTaskFormError]     = useState('');
    const [confirmDeleteTaskId, setConfirmDeleteTaskId] = useState(null);

    const accentColor = '#0056b3';

    useEffect(() => { loadProject(); }, [projectId, ownerEmail]);

    const loadProject = () => {
        const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const owner = allUsers.find(u => u.email === ownerEmail);
        const p = owner?.projects?.find(p => p.id === projectId);
        if (p) {
            setProject({
                ...p,
                collaborators: p.collaborators || [],
                invitations:   p.invitations   || [],
                tasks: [...(p.tasks || [])].sort((a, b) => (a.order || 0) - (b.order || 0)),
            });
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

    const pushNotification = (toEmail, message) => {
        const notifs = JSON.parse(localStorage.getItem('guc_notifications')) || [];
        notifs.push({ id: Date.now() + Math.random(), toEmail, message, projectId, read: false, createdAt: new Date().toISOString() });
        localStorage.setItem('guc_notifications', JSON.stringify(notifs));
    };

    const showSuccess = (msg) => { setSuccessMsg(msg); setTimeout(() => setSuccessMsg(''), 3000); };

    const getUserName = (email) => {
        const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const u = allUsers.find(u => u.email === email);
        return u?.firstName && u?.lastName ? `${u.firstName} ${u.lastName}` : email;
    };

    if (!project) return <div style={{ padding: '40px', textAlign: 'center', color: '#999', fontFamily: "'Space Grotesk', sans-serif" }}>Loading project…</div>;

    const isBachelor   = project.course === 'Bachelor Project';
    const isCreator    = user?.email === ownerEmail;
    const isCollaborator = !isCreator && (project.collaborators || []).some(c => c.email === user?.email);
    const studentCollaborators = (project.collaborators || []).filter(c => c.role === 'Collaborator');

    // ── Invite helpers ──────────────────────────────────────────────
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
        const updated = {
            ...project,
            invitations: [...project.invitations, { id: Date.now(), toEmail: target.email, toName: targetName, toRole: role, status: 'Pending' }],
        };
        saveProject(updated);
        pushNotification(target.email, `You have been invited to join "${project.title}" by ${creatorName}.`);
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
        pushNotification(email, `You have been removed from "${project.title}" by ${getUserName(user?.email)}.`);
        showSuccess(`${collab?.name || email} removed.`);
    };

    // ── Task helpers ─────────────────────────────────────────────────
    const openCreateTask = () => { setTaskForm({ title: '', description: '', assignedTo: '', status: 'Pending', deadline: '' }); setEditingTask(null); setIsTaskFormOpen(true); setTaskFormError(''); };
    const openEditTask   = (t)  => { setTaskForm({ title: t.title, description: t.description, assignedTo: t.assignedTo || '', status: t.status, deadline: t.deadline }); setEditingTask(t); setIsTaskFormOpen(true); setTaskFormError(''); };

    const handleTaskSubmit = () => {
        if (!taskForm.title.trim())       { setTaskFormError('Task title is required.');    return; }
        if (!taskForm.description.trim()) { setTaskFormError('Description is required.');   return; }
        if (!taskForm.deadline)           { setTaskFormError('Deadline is required.');       return; }

        const tasks = project.tasks || [];
        let updated;
        if (editingTask) {
            updated = tasks.map(t => t.id === editingTask.id ? { ...t, ...taskForm } : t);
        } else {
            const maxOrder = tasks.length ? Math.max(...tasks.map(t => t.order || 0)) : 0;
            updated = [...tasks, { ...taskForm, id: Date.now(), order: maxOrder + 1, instructorComment: '' }];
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
        newTasks[idx]    = { ...newTasks[idx],    order: newTasks[swapIdx].order };
        newTasks[swapIdx]= { ...newTasks[swapIdx], order: tmp };
        saveProject({ ...project, tasks: newTasks });
    };

    // ── Shared styles ────────────────────────────────────────────────
    const card = { backgroundColor: '#ffffff', borderRadius: '16px', padding: '24px', border: '1px solid #eaeaea' };
    const inputStyle = { width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box' };

    const sorted = [...project.tasks].sort((a, b) => (a.order || 0) - (b.order || 0));

    return (
        <div style={{ padding: '40px 20px', maxWidth: '820px', margin: '0 auto', fontFamily: "'Space Grotesk', sans-serif" }}>

            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '6px' }}>
                <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#666', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.9em', padding: 0 }}>← Back</button>
                <h2 style={{ margin: 0, color: '#111', fontSize: '1.6em' }}>{project.title}</h2>
            </div>
            <div style={{ marginBottom: '24px' }}>
                <span style={{ fontSize: '0.82em', backgroundColor: 'rgba(0,86,179,0.08)', color: accentColor, padding: '3px 10px', borderRadius: '8px', fontWeight: 'bold' }}>{project.course}</span>
            </div>

            {successMsg && (
                <div style={{ backgroundColor: 'rgba(40,167,69,0.1)', border: '1px solid #28a745', color: '#28a745', padding: '12px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center', fontWeight: 'bold' }}>
                    {successMsg}
                </div>
            )}

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '0', marginBottom: '24px', borderBottom: '2px solid #eaeaea' }}>
                {['overview', 'team', 'tasks'].map(tab => (
                    <button key={tab} onClick={() => setActiveTab(tab)} style={{ padding: '10px 22px', border: 'none', borderBottom: activeTab === tab ? `3px solid ${accentColor}` : '3px solid transparent', backgroundColor: 'transparent', color: activeTab === tab ? accentColor : '#666', fontWeight: activeTab === tab ? 'bold' : '500', fontFamily: "'Space Grotesk', sans-serif", cursor: 'pointer', fontSize: '0.95em', marginBottom: '-2px', textTransform: 'capitalize' }}>
                        {tab}
                    </button>
                ))}
            </div>

            {/* ════ OVERVIEW ════ */}
            {activeTab === 'overview' && (
                <div style={card}>
                    {[
                        { label: 'Course',      value: project.course },
                        { label: 'Created',     value: project.createdAt },
                        { label: 'Visibility',  value: project.visibility === 'public' ? '🌐 Public' : '🔒 Private' },
                        { label: 'Languages',   value: project.programmingLanguages || '—' },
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
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0' }}>
                            <span style={{ fontWeight: 'bold', color: '#333' }}>Report</span>
                            <a href={project.reportLink} target="_blank" rel="noreferrer" style={{ color: accentColor }}>View Report ↗</a>
                        </div>
                    )}
                </div>
            )}

            {/* ════ TEAM ════ */}
            {activeTab === 'team' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                    {/* Members */}
                    <div style={card}>
                        <h3 style={{ margin: '0 0 16px 0', color: '#111', fontSize: '1em' }}>Project Members</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {/* Creator */}
                            <MemberRow name={getUserName(ownerEmail)} email={ownerEmail} badge="Creator" badgeColor={accentColor} />
                            {/* Collaborators */}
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

                    {/* Invite (creator only) */}
                    {isCreator && (
                        <div style={card}>
                            <h3 style={{ margin: '0 0 6px 0', color: '#111', fontSize: '1em' }}>Invite People</h3>
                            <p style={{ color: '#888', fontSize: '0.85em', margin: '0 0 12px 0' }}>
                                {isBachelor
                                    ? 'Search for a course instructor linked to Bachelor Project.'
                                    : 'Search for students or instructors linked to this course.'}
                            </p>
                            <input
                                type="text"
                                placeholder="Search by name or email…"
                                value={searchQuery}
                                onChange={e => handleSearch(e.target.value)}
                                style={{ ...inputStyle, marginBottom: '10px' }}
                            />
                            {searchResults.length > 0 && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    {searchResults.map(u => {
                                        const st = getInviteStatus(u.email);
                                        const name = u.firstName && u.lastName ? `${u.firstName} ${u.lastName}` : u.email;
                                        return (
                                            <div key={u.email} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', backgroundColor: '#f9fafb', borderRadius: '10px', border: '1px solid #eaeaea' }}>
                                                <div>
                                                    <div style={{ fontWeight: 'bold', color: '#111', fontSize: '0.9em' }}>{name}</div>
                                                    <div style={{ color: '#888', fontSize: '0.8em' }}>{u.email} · {u.role}</div>
                                                </div>
                                                {st === 'added'
                                                    ? <span style={{ fontSize: '0.78em', color: '#10B981', fontWeight: 'bold' }}>Already Added</span>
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
                            {searchQuery.trim() && searchResults.length === 0 && (
                                <p style={{ color: '#999', fontSize: '0.88em', textAlign: 'center' }}>No matching users found.</p>
                            )}
                        </div>
                    )}

                    {/* Invitation Status List (creator only) */}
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
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {sorted.map((task, idx) => {
                                    const sc = STATUS_COLORS[task.status] || STATUS_COLORS.Pending;
                                    const assignedName = task.assignedTo ? getUserName(task.assignedTo) : null;
                                    const canEditStatus = isCreator || (!isCreator && isCollaborator && task.assignedTo === user?.email);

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
                                                        {task.instructorComment && <span style={{ color: '#6366f1' }}>💬 {task.instructorComment}</span>}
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
                                                {studentCollaborators.map(c => <option key={c.email} value={c.email}>{c.name} ({c.email})</option>)}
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
                                <p style={{ color: '#666', fontSize: '0.9em', lineHeight: '1.5', marginBottom: '24px' }}>This will permanently remove the task.</p>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <button onClick={() => setConfirmDeleteTaskId(null)} style={{ flex: 1, padding: '11px', backgroundColor: '#ffffff', color: '#333', border: '1px solid #ddd', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>Cancel</button>
                                    <button onClick={() => handleDeleteTask(confirmDeleteTaskId)} style={{ flex: 1, padding: '11px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>Delete</button>
                                </div>
                            </div>
                        </div>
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
