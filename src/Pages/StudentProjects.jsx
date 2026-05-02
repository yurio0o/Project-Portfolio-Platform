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

    const accentColor = '#0056b3';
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

    return (
        <div style={{ padding: '40px 20px', display: 'flex', justifyContent: 'center', fontFamily: "'Space Grotesk', sans-serif" }}>
            <div style={{ width: '100%', maxWidth: '680px' }}>

                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '30px' }}>
                    <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.9em', padding: 0 }}>
                        ← Back
                    </button>
                    <h2 style={{ margin: 0, color: '#111', fontSize: '1.6em' }}>My Projects</h2>
                </div>

                {successMessage && (
                    <div style={{ backgroundColor: 'rgba(40,167,69,0.1)', border: '1px solid #28a745', color: '#28a745', padding: '12px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center', fontWeight: 'bold' }}>
                        {successMessage}
                    </div>
                )}

                <button
                    onClick={() => { setForm(emptyForm); setEditingProject(null); setIsFormOpen(true); setFormError(''); }}
                    style={{ width: '100%', padding: '14px', backgroundColor: accentColor, color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif", fontSize: '1em', marginBottom: '24px' }}
                >
                    + Add New Project
                </button>

                {projects.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '60px 20px', color: '#999', backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #eaeaea' }}>
                        <p style={{ fontSize: '1.1em', margin: 0 }}>No projects yet. Add your first one!</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {projects.map(project => (
                            <div key={project.id} style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '24px', border: '1px solid #eaeaea', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                                    <div style={{ flex: 1 }}>
                                        <h3 style={{ margin: '0 0 4px 0', color: '#111', fontSize: '1.1em' }}>{project.title}</h3>
                                        <span style={{ fontSize: '0.82em', backgroundColor: 'rgba(0,86,179,0.08)', color: accentColor, padding: '3px 10px', borderRadius: '8px', fontWeight: 'bold' }}>{project.course}</span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: '12px' }}>
                                        {setCurrentView && setSelectedProject && (
                                            <button
                                                onClick={() => { setSelectedProject({ projectId: project.id, ownerEmail: user.email }); setCurrentView('project-detail'); }}
                                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6366f1', fontWeight: 'bold', fontSize: '0.85em', fontFamily: "'Space Grotesk', sans-serif" }}
                                            >
                                                Open →
                                            </button>
                                        )}
                                        <button onClick={() => handleEdit(project)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: accentColor, fontWeight: 'bold', fontSize: '0.85em', fontFamily: "'Space Grotesk', sans-serif" }}>Edit</button>
                                        <button onClick={() => setConfirmDeleteId(project.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#dc3545', fontWeight: 'bold', fontSize: '0.85em', fontFamily: "'Space Grotesk', sans-serif" }}>Delete</button>
                                    </div>
                                </div>

                                {/* Req 20: visibility toggle | Req 22: separate portfolio toggle */}
                                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
                                    <button
                                        onClick={() => toggleVisibility(project.id)}
                                        title="Toggle public/private visibility"
                                        style={{ fontSize: '0.75em', padding: '4px 10px', borderRadius: '8px', border: `1px solid ${project.visibility === 'public' ? '#28a745' : '#aaa'}`, backgroundColor: project.visibility === 'public' ? 'rgba(40,167,69,0.08)' : '#f9fafb', color: project.visibility === 'public' ? '#28a745' : '#666', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}
                                    >
                                        {project.visibility === 'public' ? '🌐 Public' : '🔒 Private'}
                                    </button>
                                    <button
                                        onClick={() => togglePortfolio(project.id)}
                                        title="Toggle portfolio showcase visibility (separate from public/private)"
                                        style={{ fontSize: '0.75em', padding: '4px 10px', borderRadius: '8px', border: `1px solid ${project.showOnPortfolio !== false ? '#6366f1' : '#aaa'}`, backgroundColor: project.showOnPortfolio !== false ? 'rgba(99,102,241,0.08)' : '#f9fafb', color: project.showOnPortfolio !== false ? '#6366f1' : '#888', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}
                                    >
                                        {project.showOnPortfolio !== false ? '📌 On Portfolio' : '📌 Off Portfolio'}
                                    </button>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.88em', color: '#555' }}>
                                    {project.programmingLanguages && <span>🛠 {project.programmingLanguages}</span>}
                                    {project.githubLink && <a href={project.githubLink} target="_blank" rel="noreferrer" style={{ color: accentColor, textDecoration: 'none' }}>🔗 GitHub</a>}
                                    {project.reportLink && <a href={project.reportLink} target="_blank" rel="noreferrer" style={{ color: accentColor, textDecoration: 'none' }}>📄 Project Report</a>}
                                    {project.demoVideoLink && <a href={project.demoVideoLink} target="_blank" rel="noreferrer" style={{ color: accentColor, textDecoration: 'none' }}>🎬 Demo Video</a>}

                                    {/* Req 23: Thesis drafts section for Bachelor Projects only */}
                                    {project.course === 'Bachelor Project' && (
                                        <div style={{ marginTop: '8px', padding: '10px 14px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                                                <span style={{ fontWeight: 'bold', color: '#333', fontSize: '0.95em' }}>
                                                    📄 Thesis Drafts ({(project.thesisDrafts || []).length})
                                                </span>
                                                <button
                                                    onClick={() => setManagingDraftsFor(project.id)}
                                                    style={{ fontSize: '0.8em', padding: '4px 10px', borderRadius: '6px', border: `1px solid ${accentColor}`, backgroundColor: 'transparent', color: accentColor, cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}
                                                >
                                                    Manage Drafts
                                                </button>
                                            </div>
                                            {(project.thesisDrafts || []).length === 0 ? (
                                                <p style={{ margin: 0, color: '#999', fontSize: '0.85em' }}>No drafts uploaded yet.</p>
                                            ) : (
                                                (project.thesisDrafts || []).map(d => (
                                                    <div key={d.id} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '3px 0', fontSize: '0.85em' }}>
                                                        <span>{d.isFinal ? '⭐' : '📄'}</span>
                                                        <span style={{ color: d.isFinal ? '#10B981' : '#666' }}>{d.name}</span>
                                                        {d.isFinal && <span style={{ fontSize: '0.78em', backgroundColor: 'rgba(16,185,129,0.12)', color: '#10B981', padding: '1px 6px', borderRadius: '4px', fontWeight: 'bold' }}>Final</span>}
                                                        {!d.isVisible && !d.isFinal && <span style={{ fontSize: '0.78em', color: '#aaa' }}>(private)</span>}
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    )}

                                    <span style={{ color: '#aaa', fontSize: '0.85em', marginTop: '4px' }}>Created: {project.createdAt}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Create / Edit Form Modal */}
                {isFormOpen && (
                    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                        <div style={{ backgroundColor: '#ffffff', padding: '30px', borderRadius: '16px', width: '90%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', boxSizing: 'border-box' }}>
                            <h3 style={{ margin: '0 0 20px 0', color: '#111' }}>{editingProject ? 'Edit Project' : 'Add New Project'}</h3>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '6px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>Project Title *</label>
                                    <input type="text" name="title" value={form.title} onChange={handleFormChange} placeholder="e.g. Smart Traffic Optimizer" style={{ width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box' }} />
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '6px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>Course *</label>
                                    <select name="course" value={form.course} onChange={handleFormChange} style={{ width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: form.course ? '#333' : '#999', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box' }}>
                                        <option value="">Select a course</option>
                                        <option value="Bachelor Project">Bachelor Project</option>
                                        {allCourses.map(c => (
                                            <option key={c.id} value={`${c.code}: ${c.name}`}>{c.code}: {c.name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '6px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>Programming Languages *</label>
                                    <input type="text" name="programmingLanguages" value={form.programmingLanguages} onChange={handleFormChange} placeholder="e.g. Python, React, Node.js" style={{ width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box' }} />
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '6px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>GitHub Link *</label>
                                    <input type="text" name="githubLink" value={form.githubLink} onChange={handleFormChange} placeholder="https://github.com/..." style={{ width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box' }} />
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '6px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>Project Report Link</label>
                                    <input type="text" name="reportLink" value={form.reportLink} onChange={handleFormChange} placeholder="https://drive.google.com/..." style={{ width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box' }} />
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '6px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>Demo Video Link *</label>
                                    <input type="text" name="demoVideoLink" value={form.demoVideoLink} onChange={handleFormChange} placeholder="https://youtube.com/..." style={{ width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box' }} />
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '6px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>Visibility</label>
                                    <select name="visibility" value={form.visibility} onChange={handleFormChange} style={{ width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box' }}>
                                        <option value="public">🌐 Public — visible to everyone</option>
                                        <option value="private">🔒 Private — only visible to you</option>
                                    </select>
                                </div>

                                {/* Req 22: portfolio toggle, separate from visibility */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', backgroundColor: '#f9fafb', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
                                    <input
                                        type="checkbox"
                                        name="showOnPortfolio"
                                        id="showOnPortfolio"
                                        checked={form.showOnPortfolio !== false}
                                        onChange={handleFormChange}
                                        style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: '#6366f1' }}
                                    />
                                    <label htmlFor="showOnPortfolio" style={{ color: '#333', fontSize: '0.9em', fontWeight: 'bold', cursor: 'pointer', userSelect: 'none' }}>
                                        📌 Show on public portfolio showcase
                                    </label>
                                </div>

                                {formError && (
                                    <div style={{ backgroundColor: 'rgba(220,53,69,0.1)', border: '1px solid #dc3545', color: '#dc3545', padding: '10px', borderRadius: '8px', fontWeight: 'bold', fontSize: '0.88em' }}>
                                        {formError}
                                    </div>
                                )}

                                <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
                                    <button onClick={() => { setIsFormOpen(false); setEditingProject(null); }} style={{ flex: 1, padding: '12px', backgroundColor: '#ffffff', color: '#333', border: '1px solid #ddd', borderRadius: '8px', cursor: 'pointer', fontWeight: '500', fontFamily: "'Space Grotesk', sans-serif" }}>Cancel</button>
                                    <button onClick={handleSubmit} style={{ flex: 1, padding: '12px', backgroundColor: accentColor, color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>
                                        {editingProject ? 'Save Changes' : 'Create Project'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Delete Confirm Modal */}
                {confirmDeleteId && (
                    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
                        <div style={{ backgroundColor: '#ffffff', padding: '30px', borderRadius: '16px', width: '90%', maxWidth: '380px', textAlign: 'center', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
                            <div style={{ width: '52px', height: '52px', borderRadius: '50%', backgroundColor: 'rgba(220,53,69,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#dc3545', margin: '0 auto 16px' }}>
                                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M3 6h18"></path>
                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                </svg>
                            </div>
                            <h3 style={{ margin: '0 0 10px 0', color: '#111' }}>Delete Project?</h3>
                            <p style={{ color: '#666', fontSize: '0.9em', lineHeight: '1.5', marginBottom: '24px' }}>This will permanently delete the project. This action cannot be undone.</p>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <button onClick={() => setConfirmDeleteId(null)} style={{ flex: 1, padding: '11px', backgroundColor: '#ffffff', color: '#333', border: '1px solid #ddd', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>Cancel</button>
                                <button onClick={() => handleDelete(confirmDeleteId)} style={{ flex: 1, padding: '11px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>Delete</button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Req 23 & 24: Thesis Drafts Management Modal */}
                {managingDraftsFor && managingProject && (
                    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                        <div style={{ backgroundColor: '#ffffff', padding: '30px', borderRadius: '16px', width: '90%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', boxSizing: 'border-box' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                <h3 style={{ margin: 0, color: '#111' }}>Thesis Drafts</h3>
                                <button onClick={() => setManagingDraftsFor(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#666', fontSize: '1.2em', lineHeight: 1 }}>✕</button>
                            </div>
                            <p style={{ color: '#666', fontSize: '0.87em', marginTop: 0, marginBottom: '20px', lineHeight: '1.5' }}>
                                Upload multiple drafts. Mark one as <strong>Final Draft</strong> — all others automatically become private. Only the final draft is visible to instructors.
                            </p>

                            <div style={{ padding: '14px', border: '1px dashed #cbd5e1', borderRadius: '8px', backgroundColor: '#f8fafc', marginBottom: '20px' }}>
                                <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>Upload New Draft (PDF)</label>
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
                                    style={{ width: '100%', fontSize: '0.85em', color: '#666', boxSizing: 'border-box' }}
                                />
                            </div>

                            {(managingProject.thesisDrafts || []).length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '30px', color: '#999', backgroundColor: '#f9fafb', borderRadius: '8px' }}>
                                    <p style={{ margin: 0 }}>No drafts uploaded yet.</p>
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    {(managingProject.thesisDrafts || []).map(draft => (
                                        <div key={draft.id} style={{ padding: '14px', borderRadius: '10px', border: `1px solid ${draft.isFinal ? '#10B981' : '#e5e7eb'}`, backgroundColor: draft.isFinal ? 'rgba(16,185,129,0.04)' : '#ffffff' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                                                <div style={{ flex: 1, minWidth: 0 }}>
                                                    <p style={{ margin: '0 0 5px 0', fontWeight: 'bold', color: '#111', fontSize: '0.9em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                        {draft.isFinal ? '⭐ ' : '📄 '}{draft.name}
                                                    </p>
                                                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                                        {draft.isFinal && (
                                                            <span style={{ fontSize: '0.75em', backgroundColor: 'rgba(16,185,129,0.12)', color: '#10B981', padding: '2px 8px', borderRadius: '4px', fontWeight: 'bold' }}>Final Draft</span>
                                                        )}
                                                        {!draft.isFinal && draft.isVisible && (
                                                            <span style={{ fontSize: '0.75em', backgroundColor: 'rgba(99,102,241,0.08)', color: '#6366f1', padding: '2px 8px', borderRadius: '4px', fontWeight: 'bold' }}>Visible</span>
                                                        )}
                                                        {!draft.isFinal && !draft.isVisible && (
                                                            <span style={{ fontSize: '0.75em', backgroundColor: 'rgba(107,114,128,0.1)', color: '#6b7280', padding: '2px 8px', borderRadius: '4px', fontWeight: 'bold' }}>Private</span>
                                                        )}
                                                    </div>
                                                </div>
                                                <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                                                    {!draft.isFinal && (
                                                        <button
                                                            onClick={() => handleSetFinalDraft(managingDraftsFor, draft.id)}
                                                            style={{ padding: '5px 10px', fontSize: '0.78em', borderRadius: '6px', border: '1px solid #10B981', backgroundColor: 'rgba(16,185,129,0.08)', color: '#10B981', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif", whiteSpace: 'nowrap' }}
                                                        >
                                                            Set as Final
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => handleRemoveDraft(managingDraftsFor, draft.id)}
                                                        style={{ padding: '5px 10px', fontSize: '0.78em', borderRadius: '6px', border: '1px solid #dc3545', backgroundColor: 'rgba(220,53,69,0.05)', color: '#dc3545', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}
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
                                style={{ width: '100%', marginTop: '20px', padding: '12px', backgroundColor: '#ffffff', color: '#333', border: '1px solid #ddd', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}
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
