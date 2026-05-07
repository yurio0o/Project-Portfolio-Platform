import React, { useState, useEffect, useRef } from 'react';

function StudentProjects({ user, onBack, setCurrentView, setSelectedProject }) {
    const [projects, setProjects] = useState([]);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingProject, setEditingProject] = useState(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState(null);
    const [successMessage, setSuccessMessage] = useState('');
    const [managingDraftsFor, setManagingDraftsFor] = useState(null);
    const draftsFileRef = useRef(null);

    const emptyForm = {
        title: '',
        course: '',
        githubLink: '',
        reportLink: '',
        programmingLanguages: '',
        demoVideoLink: '',
        visibility: 'public',
        showOnPortfolio: true,
    };
    const [form, setForm] = useState(emptyForm);
    const [formError, setFormError] = useState('');

    // ── Design tokens ──
    const D = {
        black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
        border: '#303030', gold: '#C9A84C',
        white: '#F9F6EE', muted: '#888070', muted2: '#5A554A',
        green: '#4CAF76', red: '#D94F4F',
        fontDisplay: "'Lora', Georgia, serif",
        fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
        radius: '22px', radiusLg: '28px',
    };

    const allCourses = JSON.parse(localStorage.getItem('guc_courses')) || [];

    // Migrate legacy single thesisDraft to thesisDrafts array
    const migrateDrafts = (project) => {
        if (!project.thesisDrafts) {
            const drafts = project.thesisDraft
                ? [{ id: Date.now() + Math.random(), name: project.thesisDraftName || 'thesis.pdf', data: project.thesisDraft, isFinal: false, isVisible: true }]
                : [];
            return { ...project, thesisDrafts: drafts };
        }
        return project;
    };

    useEffect(() => {
        const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const currentUser = existingUsers.find(u => u.email === user?.email);
        setProjects((currentUser?.projects || []).map(migrateDrafts));
    }, [user]);

    const saveToStorage = (updatedProjects) => {
        const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const updatedUsers = existingUsers.map(u =>
            u.email === user.email ? { ...u, projects: updatedProjects } : u
        );
        localStorage.setItem('guc_users', JSON.stringify(updatedUsers));
        setProjects(updatedProjects);
    };

    const handleFormChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
        setFormError('');
    };

    const isValidUrl = (string) => {
        try { new URL(string); return true; } catch (_) { return false; }
    };

    const handleSubmit = () => {
        if (!form.title.trim()) { setFormError('Project title is required.'); return; }
        if (!form.course) { setFormError('Please select a course.'); return; }
        if (!form.githubLink.trim()) { setFormError('GitHub link is required.'); return; }
        if (!form.programmingLanguages.trim()) { setFormError('Programming languages are required.'); return; }
        if (!form.demoVideoLink.trim()) { setFormError('Demo video link is required.'); return; }
        if (!isValidUrl(form.githubLink)) { setFormError('Please enter a valid GitHub URL (including http/https).'); return; }
        if (form.reportLink && !isValidUrl(form.reportLink)) { setFormError('Please enter a valid Project Report URL (including http/https).'); return; }
        if (!isValidUrl(form.demoVideoLink)) { setFormError('Please enter a valid Demo Video URL (including http/https).'); return; }

        let updatedProjects = [...projects];

        if (editingProject) {
            updatedProjects = updatedProjects.map(p =>
                p.id === editingProject.id
                    ? { ...form, id: p.id, createdAt: p.createdAt, thesisDrafts: p.thesisDrafts || [] }
                    : p
            );
            saveToStorage(updatedProjects);
            setSuccessMessage('Project updated successfully!');
        } else {
            const newProject = {
                ...form,
                id: Date.now(),
                createdAt: new Date().toLocaleDateString('en-GB'),
                thesisDrafts: [],
            };
            updatedProjects.push(newProject);
            saveToStorage(updatedProjects);
            setSuccessMessage('Project created successfully!');
        }

        setIsFormOpen(false);
        setEditingProject(null);
        setForm(emptyForm);
        setTimeout(() => setSuccessMessage(''), 3000);
    };

    const handleEdit = (project) => {
        setForm({
            title: project.title || '',
            course: project.course || '',
            githubLink: project.githubLink || '',
            reportLink: project.reportLink || '',
            programmingLanguages: project.programmingLanguages || '',
            demoVideoLink: project.demoVideoLink || '',
            visibility: project.visibility || 'public',
            showOnPortfolio: project.showOnPortfolio !== false,
        });
        setEditingProject(project);
        setIsFormOpen(true);
        setFormError('');
    };

    const handleDelete = (id) => {
        const updated = projects.filter(p => p.id !== id);
        saveToStorage(updated);
        setConfirmDeleteId(null);
        setSuccessMessage('Project deleted.');
        setTimeout(() => setSuccessMessage(''), 3000);
    };

    const toggleVisibility = (id) => {
        const updated = projects.map(p =>
            p.id === id ? { ...p, visibility: p.visibility === 'public' ? 'private' : 'public' } : p
        );
        saveToStorage(updated);
    };

    const togglePortfolio = (id) => {
        const updated = projects.map(p =>
            p.id === id ? { ...p, showOnPortfolio: p.showOnPortfolio === false } : p
        );
        saveToStorage(updated);
    };

    // Thesis draft management (Req 23 & 24)
    const handleAddDraft = (projectId, file) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            const newDraft = { id: Date.now(), name: file.name, data: reader.result, isFinal: false, isVisible: true };
            const updated = projects.map(p =>
                p.id !== projectId ? p : { ...p, thesisDrafts: [...(p.thesisDrafts || []), newDraft] }
            );
            saveToStorage(updated);
        };
        reader.readAsDataURL(file);
    };

    // Req 24: set one draft as final, all others become private (isVisible: false)
    const handleSetFinalDraft = (projectId, draftId) => {
        const updated = projects.map(p => {
            if (p.id !== projectId) return p;
            const newDrafts = (p.thesisDrafts || []).map(d => ({
                ...d,
                isFinal: d.id === draftId,
                isVisible: d.id === draftId,
            }));
            return { ...p, thesisDrafts: newDrafts };
        });
        saveToStorage(updated);
    };

    const handleRemoveDraft = (projectId, draftId) => {
        const updated = projects.map(p =>
            p.id !== projectId ? p : { ...p, thesisDrafts: (p.thesisDrafts || []).filter(d => d.id !== draftId) }
        );
        saveToStorage(updated);
    };

    const managingProject = projects.find(p => p.id === managingDraftsFor);

    const inputStyle = {
        width: '100%', padding: '11px 15px', borderRadius: D.radius,
        border: `1px solid ${D.border}`, backgroundColor: D.black3,
        color: D.white, fontFamily: D.fontBody, fontSize: '0.88rem',
        outline: 'none', boxSizing: 'border-box',
    };
    const labelStyle = {
        display: 'block', marginBottom: '6px', fontSize: '0.72rem',
        fontWeight: 700, color: D.muted, letterSpacing: '0.05em', textTransform: 'uppercase',
    };

    return (
        <div style={{ padding: '40px 20px', display: 'flex', justifyContent: 'center', fontFamily: D.fontBody }}>
            <div style={{ width: '100%', maxWidth: '680px' }}>

                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '30px' }}>
                    <button
                        onClick={onBack}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: D.muted, display: 'inline-flex', alignItems: 'center', gap: '6px', fontFamily: D.fontBody, fontSize: '0.85rem', fontWeight: 500, padding: 0, transition: 'color 0.2s' }}
                        onMouseEnter={e => e.currentTarget.style.color = D.white}
                        onMouseLeave={e => e.currentTarget.style.color = D.muted}
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>
                        Back
                    </button>
                    <h2 style={{ margin: 0, fontFamily: D.fontDisplay, color: D.white, fontSize: '1.6rem', fontWeight: 700 }}>My Projects</h2>
                </div>

                {/* Success alert */}
                {successMessage && (
                    <div style={{ backgroundColor: 'rgba(76,175,118,0.1)', border: '1px solid rgba(76,175,118,0.3)', color: D.green, padding: '12px', borderRadius: D.radius, marginBottom: '20px', textAlign: 'center', fontWeight: 600, fontSize: '0.88rem' }}>
                        {successMessage}
                    </div>
                )}

                {/* Add project button */}
                <button
                    onClick={() => { setForm(emptyForm); setEditingProject(null); setIsFormOpen(true); setFormError(''); }}
                    style={{ width: '100%', padding: '13px', backgroundColor: D.gold, color: D.black, border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.95rem', marginBottom: '24px' }}
                >
                    + Add New Project
                </button>

                {/* Project list */}
                {projects.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '60px 20px', color: D.muted2, backgroundColor: D.black2, borderRadius: D.radiusLg, border: `1px solid ${D.border}` }}>
                        <p style={{ fontSize: '1rem', margin: 0, fontStyle: 'italic' }}>No projects yet. Add your first one!</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {projects.map(project => (
                            <div key={project.id} style={{ backgroundColor: D.black2, borderRadius: D.radiusLg, padding: '24px', border: `1px solid ${D.border}`, boxShadow: '0 2px 12px rgba(0,0,0,0.2)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                                    <div style={{ flex: 1 }}>
                                        <h3 style={{ margin: '0 0 6px 0', fontFamily: D.fontDisplay, color: D.white, fontSize: '1.05rem', fontWeight: 600 }}>{project.title}</h3>
                                        <span style={{ fontSize: '0.75em', backgroundColor: 'rgba(201,168,76,0.12)', color: D.gold, padding: '3px 10px', borderRadius: '8px', fontWeight: 700 }}>{project.course}</span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginLeft: '12px', flexShrink: 0 }}>
                                        {setCurrentView && setSelectedProject && (
                                            <button
                                                onClick={() => { setSelectedProject({ projectId: project.id, ownerEmail: user.email }); setCurrentView('project-detail'); }}
                                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: D.muted, fontWeight: 600, fontSize: '0.85em', fontFamily: D.fontBody, transition: 'color 0.2s' }}
                                                onMouseEnter={e => e.currentTarget.style.color = D.white}
                                                onMouseLeave={e => e.currentTarget.style.color = D.muted}
                                            >
                                                Open →
                                            </button>
                                        )}
                                        <button
                                            onClick={() => handleEdit(project)}
                                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: D.gold, fontWeight: 600, fontSize: '0.85em', fontFamily: D.fontBody }}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => setConfirmDeleteId(project.id)}
                                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: D.red, fontWeight: 600, fontSize: '0.85em', fontFamily: D.fontBody }}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>

                                {/* Visibility + portfolio toggles */}
                                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
                                    <button
                                        onClick={() => toggleVisibility(project.id)}
                                        title="Toggle public/private visibility"
                                        style={{ fontSize: '0.72em', padding: '4px 10px', borderRadius: '8px', border: `1px solid ${project.visibility === 'public' ? 'rgba(76,175,118,0.4)' : D.border}`, backgroundColor: project.visibility === 'public' ? 'rgba(76,175,118,0.1)' : D.black3, color: project.visibility === 'public' ? D.green : D.muted, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}
                                    >
                                        {project.visibility === 'public' ? '🌐 Public' : '🔒 Private'}
                                    </button>
                                    <button
                                        onClick={() => togglePortfolio(project.id)}
                                        title="Toggle portfolio showcase visibility"
                                        style={{ fontSize: '0.72em', padding: '4px 10px', borderRadius: '8px', border: `1px solid ${project.showOnPortfolio !== false ? 'rgba(201,168,76,0.35)' : D.border}`, backgroundColor: project.showOnPortfolio !== false ? 'rgba(201,168,76,0.1)' : D.black3, color: project.showOnPortfolio !== false ? D.gold : D.muted, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}
                                    >
                                        {project.showOnPortfolio !== false ? '📌 On Portfolio' : '📌 Off Portfolio'}
                                    </button>
                                </div>

                                {/* Project details */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '0.85em' }}>
                                    {project.programmingLanguages && <span style={{ color: D.muted }}>🛠 {project.programmingLanguages}</span>}
                                    {project.githubLink && <a href={project.githubLink} target="_blank" rel="noreferrer" style={{ color: D.gold, textDecoration: 'none' }}>🔗 GitHub</a>}
                                    {project.reportLink && <a href={project.reportLink} target="_blank" rel="noreferrer" style={{ color: D.gold, textDecoration: 'none' }}>📄 Project Report</a>}
                                    {project.demoVideoLink && <a href={project.demoVideoLink} target="_blank" rel="noreferrer" style={{ color: D.gold, textDecoration: 'none' }}>🎬 Demo Video</a>}

                                    {/* Req 23: Thesis drafts section for Bachelor Projects only */}
                                    {project.course === 'Bachelor Project' && (
                                        <div style={{ marginTop: '10px', padding: '12px 14px', backgroundColor: D.black3, borderRadius: '14px', border: `1px dashed ${D.border}` }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                                <span style={{ fontWeight: 700, color: D.white, fontSize: '0.9em' }}>
                                                    📄 Thesis Drafts ({(project.thesisDrafts || []).length})
                                                </span>
                                                <button
                                                    onClick={() => setManagingDraftsFor(project.id)}
                                                    style={{ fontSize: '0.78em', padding: '4px 10px', borderRadius: '8px', border: `1px solid rgba(201,168,76,0.4)`, backgroundColor: 'transparent', color: D.gold, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}
                                                >
                                                    Manage Drafts
                                                </button>
                                            </div>
                                            {(project.thesisDrafts || []).length === 0 ? (
                                                <p style={{ margin: 0, color: D.muted2, fontSize: '0.85em', fontStyle: 'italic' }}>No drafts uploaded yet.</p>
                                            ) : (
                                                (project.thesisDrafts || []).map(d => (
                                                    <div key={d.id} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '3px 0', fontSize: '0.85em' }}>
                                                        <span>{d.isFinal ? '⭐' : '📄'}</span>
                                                        <span style={{ color: d.isFinal ? D.green : D.muted }}>{d.name}</span>
                                                        {d.isFinal && <span style={{ fontSize: '0.78em', backgroundColor: 'rgba(76,175,118,0.12)', color: D.green, padding: '1px 6px', borderRadius: '4px', fontWeight: 700 }}>Final</span>}
                                                        {!d.isVisible && !d.isFinal && <span style={{ fontSize: '0.78em', color: D.muted2 }}>(private)</span>}
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    )}

                                    <span style={{ color: D.muted2, fontSize: '0.82em', marginTop: '4px' }}>Created: {project.createdAt}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* ── Create / Edit Form Modal ── */}
                {isFormOpen && (
                    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                        <div style={{ backgroundColor: D.black2, border: `1px solid ${D.border}`, borderTop: `3px solid ${D.gold}`, padding: '30px', borderRadius: D.radiusLg, width: '90%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.5)', boxSizing: 'border-box' }}>
                            <h3 style={{ margin: '0 0 20px 0', fontFamily: D.fontDisplay, color: D.white, fontWeight: 700 }}>{editingProject ? 'Edit Project' : 'Add New Project'}</h3>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                                <div>
                                    <label style={labelStyle}>Project Title *</label>
                                    <input type="text" name="title" value={form.title} onChange={handleFormChange} placeholder="e.g. Smart Traffic Optimizer" style={inputStyle} />
                                </div>
                                <div>
                                    <label style={labelStyle}>Course *</label>
                                    <select name="course" value={form.course} onChange={handleFormChange} style={{ ...inputStyle, cursor: 'pointer', appearance: 'none', color: form.course ? D.white : D.muted }}>
                                        <option value="">Select a course</option>
                                        <option value="Bachelor Project">Bachelor Project</option>
                                        {allCourses.map(c => (
                                            <option key={c.id} value={`${c.code}: ${c.name}`}>{c.code}: {c.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label style={labelStyle}>Programming Languages *</label>
                                    <input type="text" name="programmingLanguages" value={form.programmingLanguages} onChange={handleFormChange} placeholder="e.g. Python, React, Node.js" style={inputStyle} />
                                </div>
                                <div>
                                    <label style={labelStyle}>GitHub Link *</label>
                                    <input type="text" name="githubLink" value={form.githubLink} onChange={handleFormChange} placeholder="https://github.com/..." style={inputStyle} />
                                </div>
                                <div>
                                    <label style={labelStyle}>Project Report Link</label>
                                    <input type="text" name="reportLink" value={form.reportLink} onChange={handleFormChange} placeholder="https://drive.google.com/..." style={inputStyle} />
                                </div>
                                <div>
                                    <label style={labelStyle}>Demo Video Link *</label>
                                    <input type="text" name="demoVideoLink" value={form.demoVideoLink} onChange={handleFormChange} placeholder="https://youtube.com/..." style={inputStyle} />
                                </div>
                                <div>
                                    <label style={labelStyle}>Visibility</label>
                                    <select name="visibility" value={form.visibility} onChange={handleFormChange} style={{ ...inputStyle, cursor: 'pointer', appearance: 'none' }}>
                                        <option value="public">🌐 Public — visible to everyone</option>
                                        <option value="private">🔒 Private — only visible to you</option>
                                    </select>
                                </div>

                                {/* Req 22: portfolio toggle */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 14px', backgroundColor: D.black3, borderRadius: '14px', border: `1px solid ${D.border}` }}>
                                    <input
                                        type="checkbox"
                                        name="showOnPortfolio"
                                        id="showOnPortfolio"
                                        checked={form.showOnPortfolio !== false}
                                        onChange={handleFormChange}
                                        style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: D.gold }}
                                    />
                                    <label htmlFor="showOnPortfolio" style={{ color: D.white, fontSize: '0.88rem', fontWeight: 600, cursor: 'pointer', userSelect: 'none' }}>
                                        📌 Show on public portfolio showcase
                                    </label>
                                </div>

                                {formError && (
                                    <div style={{ backgroundColor: 'rgba(217,79,79,0.1)', border: '1px solid rgba(217,79,79,0.3)', color: D.red, padding: '10px 14px', borderRadius: D.radius, fontWeight: 600, fontSize: '0.85em' }}>
                                        {formError}
                                    </div>
                                )}

                                <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
                                    <button
                                        onClick={() => { setIsFormOpen(false); setEditingProject(null); }}
                                        style={{ flex: 1, padding: '12px', backgroundColor: 'transparent', color: D.white, border: `1px solid ${D.border}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 500, fontFamily: D.fontBody, fontSize: '0.88rem' }}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleSubmit}
                                        style={{ flex: 1, padding: '12px', backgroundColor: D.gold, color: D.black, border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.88rem' }}
                                    >
                                        {editingProject ? 'Save Changes' : 'Create Project'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* ── Delete Confirm Modal ── */}
                {confirmDeleteId && (
                    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
                        <div style={{ backgroundColor: D.black2, border: `1px solid ${D.border}`, padding: '32px', borderRadius: D.radiusLg, width: '90%', maxWidth: '380px', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}>
                            <div style={{ width: '52px', height: '52px', borderRadius: '50%', backgroundColor: 'rgba(217,79,79,0.1)', border: '1px solid rgba(217,79,79,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.red, margin: '0 auto 18px' }}>
                                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M3 6h18"></path>
                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                </svg>
                            </div>
                            <h3 style={{ margin: '0 0 10px 0', fontFamily: D.fontDisplay, color: D.white, fontWeight: 700 }}>Delete Project?</h3>
                            <p style={{ color: D.muted, fontSize: '0.9em', lineHeight: '1.5', marginBottom: '24px' }}>This will permanently delete the project. This action cannot be undone.</p>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <button
                                    onClick={() => setConfirmDeleteId(null)}
                                    style={{ flex: 1, padding: '11px', backgroundColor: 'transparent', color: D.white, border: `1px solid ${D.border}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 600, fontFamily: D.fontBody, fontSize: '0.88rem' }}
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => handleDelete(confirmDeleteId)}
                                    style={{ flex: 1, padding: '11px', backgroundColor: D.red, color: D.white, border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.88rem' }}
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* ── Req 23 & 24: Thesis Drafts Management Modal ── */}
                {managingDraftsFor && managingProject && (
                    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                        <div style={{ backgroundColor: D.black2, border: `1px solid ${D.border}`, borderTop: `3px solid ${D.gold}`, padding: '30px', borderRadius: D.radiusLg, width: '90%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.5)', boxSizing: 'border-box' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                <h3 style={{ margin: 0, fontFamily: D.fontDisplay, color: D.white, fontWeight: 700 }}>Thesis Drafts</h3>
                                <button
                                    onClick={() => setManagingDraftsFor(null)}
                                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: D.muted, fontSize: '1.2em', lineHeight: 1 }}
                                >
                                    ✕
                                </button>
                            </div>
                            <p style={{ color: D.muted, fontSize: '0.85em', marginTop: 0, marginBottom: '20px', lineHeight: '1.6' }}>
                                Upload multiple drafts. Mark one as <strong style={{ color: D.white }}>Final Draft</strong> — all others automatically become private. Only the final draft is visible to instructors.
                            </p>

                            {/* Upload area */}
                            <div style={{ padding: '14px', border: `1px dashed ${D.border}`, borderRadius: '14px', backgroundColor: D.black3, marginBottom: '20px' }}>
                                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.72rem', fontWeight: 700, color: D.muted, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Upload New Draft (PDF)</label>
                                <input
                                    ref={draftsFileRef}
                                    type="file"
                                    accept=".pdf"
                                    onChange={(e) => {
                                        const file = e.target.files[0];
                                        if (!file) return;
                                        handleAddDraft(managingDraftsFor, file);
                                        e.target.value = '';
                                    }}
                                    style={{ width: '100%', fontSize: '0.85em', color: D.muted, boxSizing: 'border-box' }}
                                />
                            </div>

                            {(managingProject.thesisDrafts || []).length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '30px', color: D.muted2, backgroundColor: D.black3, borderRadius: '14px', fontStyle: 'italic' }}>
                                    <p style={{ margin: 0 }}>No drafts uploaded yet.</p>
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    {(managingProject.thesisDrafts || []).map(draft => (
                                        <div key={draft.id} style={{ padding: '14px', borderRadius: D.radius, border: `1px solid ${draft.isFinal ? 'rgba(76,175,118,0.4)' : D.border}`, backgroundColor: draft.isFinal ? 'rgba(76,175,118,0.06)' : D.black3 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                                                <div style={{ flex: 1, minWidth: 0 }}>
                                                    <p style={{ margin: '0 0 5px 0', fontWeight: 600, color: D.white, fontSize: '0.88em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                        {draft.isFinal ? '⭐ ' : '📄 '}{draft.name}
                                                    </p>
                                                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                                        {draft.isFinal && (
                                                            <span style={{ fontSize: '0.72em', backgroundColor: 'rgba(76,175,118,0.12)', color: D.green, padding: '2px 8px', borderRadius: '6px', fontWeight: 700 }}>Final Draft</span>
                                                        )}
                                                        {!draft.isFinal && draft.isVisible && (
                                                            <span style={{ fontSize: '0.72em', backgroundColor: 'rgba(201,168,76,0.1)', color: D.gold, padding: '2px 8px', borderRadius: '6px', fontWeight: 700 }}>Visible</span>
                                                        )}
                                                        {!draft.isFinal && !draft.isVisible && (
                                                            <span style={{ fontSize: '0.72em', backgroundColor: D.black3, color: D.muted2, padding: '2px 8px', borderRadius: '6px', fontWeight: 700 }}>Private</span>
                                                        )}
                                                    </div>
                                                </div>
                                                <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                                                    {!draft.isFinal && (
                                                        <button
                                                            onClick={() => handleSetFinalDraft(managingDraftsFor, draft.id)}
                                                            style={{ padding: '5px 10px', fontSize: '0.75em', borderRadius: '8px', border: '1px solid rgba(76,175,118,0.4)', backgroundColor: 'rgba(76,175,118,0.08)', color: D.green, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, whiteSpace: 'nowrap' }}
                                                        >
                                                            Set as Final
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => handleRemoveDraft(managingDraftsFor, draft.id)}
                                                        style={{ padding: '5px 10px', fontSize: '0.75em', borderRadius: '8px', border: `1px solid rgba(217,79,79,0.4)`, backgroundColor: 'rgba(217,79,79,0.06)', color: D.red, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}
                                                    >
                                                        Remove
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <button
                                onClick={() => setManagingDraftsFor(null)}
                                style={{ width: '100%', marginTop: '20px', padding: '12px', backgroundColor: 'transparent', color: D.white, border: `1px solid ${D.border}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 600, fontFamily: D.fontBody, fontSize: '0.88rem' }}
                            >
                                Done
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default StudentProjects;
