import React, { useState, useEffect, useRef } from 'react';

function StudentProjects({ user, onBack, setCurrentView, setSelectedProject, lightMode = false }) {
    const [projects, setProjects] = useState([]);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingProject, setEditingProject] = useState(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState(null);
    const [successMessage, setSuccessMessage] = useState('');
    const [managingDraftsFor, setManagingDraftsFor] = useState(null);
    const [appealingFor, setAppealingFor] = useState(null);
    const [appealText, setAppealText] = useState('');
    const [appealError, setAppealError] = useState('');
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

    const D = lightMode ? {
        black: '#F7F4ED', black2: '#FFFFFF', black3: '#EFF0E8',
        border: '#DEDAD0', gold: '#A67C1E', goldHover: '#8E6919',
        white: '#1A1714', muted: '#6E6659', muted2: '#ABA498',
        green: '#1A6B3C', red: '#B91C1C',
        fontDisplay: "'Lora', Georgia, serif",
        fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
        radius: '22px', radiusLg: '28px',
    } : {
        black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
        border: '#303030', gold: '#C9A84C', goldHover: '#E5C05E',
        white: '#F9F6EE', muted: '#888070', muted2: '#5A554A',
        green: '#4CAF76', red: '#D94F4F',
        fontDisplay: "'Lora', Georgia, serif",
        fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
        radius: '22px', radiusLg: '28px',
    };

    const allCourses = JSON.parse(localStorage.getItem('guc_courses')) || [];

    useEffect(() => {
        const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const currentUser = existingUsers.find(u => u.email === user?.email);
        setProjects(currentUser?.projects || []);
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

    const handleSubmit = () => {
        if (!form.title.trim() || !form.course || !form.githubLink.trim() || !form.programmingLanguages.trim() || !form.demoVideoLink.trim()) {
            setFormError('Please fill in all required fields.');
            return;
        }
        let updatedProjects = [...projects];
        if (editingProject) {
            updatedProjects = updatedProjects.map(p => p.id === editingProject.id ? { ...form, id: p.id, createdAt: p.createdAt, thesisDrafts: p.thesisDrafts || [] } : p);
            setSuccessMessage('Project updated!');
        } else {
            updatedProjects.push({ ...form, id: Date.now(), createdAt: new Date().toLocaleDateString('en-GB'), thesisDrafts: [] });
            setSuccessMessage('Project created!');
        }
        saveToStorage(updatedProjects);
        setIsFormOpen(false);
        setForm(emptyForm);
        setTimeout(() => setSuccessMessage(''), 3000);
    };

    const handleSubmitAppeal = () => {
        if (!appealText.trim()) return;
        const updated = projects.map(p => p.id !== appealingFor ? p : {
            ...p,
            appeal: { message: appealText.trim(), submittedAt: new Date().toISOString(), status: 'Pending' }
        });
        saveToStorage(updated);
        setAppealingFor(null);
        setAppealText('');
    };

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
        <div style={{ padding: '100px 20px 40px 20px', display: 'flex', justifyContent: 'center', boxSizing: 'border-box', maxWidth: '100%', margin: '0', fontFamily: D.fontBody, backgroundColor: D.black, minHeight: '100vh' }}>
        <div style={{ width: '100%', maxWidth: '1100px' }}>

            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '30px' }}>
                <h2 style={{ margin: 0, fontFamily: D.fontDisplay, color: D.white, fontSize: '1.6rem', fontWeight: 700 }}>My Projects</h2>
            </div>

            {successMessage && <div style={{ backgroundColor: 'rgba(76,175,118,0.1)', color: D.green, padding: '12px', borderRadius: D.radius, marginBottom: '20px', textAlign: 'center' }}>{successMessage}</div>}

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '20px' }}>
                <button onClick={() => { setForm(emptyForm); setEditingProject(null); setIsFormOpen(true); }} style={{ padding: '9px 20px', backgroundColor: D.gold, color: D.black, border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700 }}>+ Add New Project</button>
            </div>

                {/* ── RESTORED ORIGINAL PROJECT CARDS ── */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {projects.map(project => (
                        <div
                            key={project.id}
                            onClick={() => { setSelectedProject({ projectId: project.id, ownerEmail: user.email }); setCurrentView('project-detail'); }}
                            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.4)'; e.currentTarget.style.backgroundColor = D.black3; }}
                            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.2)'; e.currentTarget.style.backgroundColor = D.black2; }}
                            style={{ backgroundColor: D.black2, borderRadius: D.radiusLg, padding: '24px', border: `1px solid ${D.border}`, boxShadow: '0 2px 12px rgba(0,0,0,0.2)', cursor: 'pointer', transition: 'all 0.2s ease' }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                                <div style={{ flex: 1 }}>
                                    <h3 style={{ margin: '0 0 6px 0', fontFamily: D.fontDisplay, color: D.white, fontSize: '1.05rem', fontWeight: 600 }}>{project.title}</h3>
                                    <span style={{ fontSize: '0.75em', backgroundColor: 'rgba(201,168,76,0.12)', color: D.gold, padding: '3px 10px', borderRadius: '8px', fontWeight: 700 }}>{project.course}</span>
                                </div>
                                <button onClick={e => { e.stopPropagation(); setConfirmDeleteId(project.id); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: D.red, fontWeight: 600, fontSize: '0.85em' }}>Delete</button>
                            </div>

                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '4px' }}>
                                <span style={{ fontSize: '0.72em', padding: '3px 10px', borderRadius: '8px', border: `1px solid ${project.visibility === 'public' ? 'rgba(76,175,118,0.4)' : D.border}`, backgroundColor: project.visibility === 'public' ? 'rgba(76,175,118,0.1)' : D.black3, color: project.visibility === 'public' ? D.green : D.muted, fontWeight: 700 }}>{project.visibility === 'public' ? 'Public' : 'Private'}</span>
                                <span style={{ fontSize: '0.72em', padding: '3px 10px', borderRadius: '8px', border: `1px solid ${project.showOnPortfolio !== false ? 'rgba(201,168,76,0.35)' : D.border}`, backgroundColor: project.showOnPortfolio !== false ? 'rgba(201,168,76,0.1)' : D.black3, color: project.showOnPortfolio !== false ? D.gold : D.muted, fontWeight: 700 }}>{project.showOnPortfolio !== false ? 'On Portfolio' : 'Off Portfolio'}</span>
                                {project.flagged && <span style={{ fontSize: '0.72em', padding: '3px 10px', borderRadius: '8px', border: '1px solid rgba(217,79,79,0.4)', backgroundColor: 'rgba(217,79,79,0.1)', color: D.red, fontWeight: 700 }}>🚩 Flagged</span>}
                            </div>

                            {project.flagged && (
                                <div onClick={e => e.stopPropagation()} style={{ marginTop: '14px', padding: '14px', backgroundColor: 'rgba(217,79,79,0.05)', border: '1px solid rgba(217,79,79,0.2)', borderRadius: '14px' }}>
                                    <div style={{ fontSize: '0.78em', fontWeight: 700, color: D.red, marginBottom: '6px' }}>Flag Reason</div>
                                    <p style={{ margin: '0 0 10px', color: D.muted, fontSize: '0.83em', lineHeight: 1.5 }}>{project.flagReason}</p>
                                    {!project.appeal ? (
                                        <button onClick={e => { e.stopPropagation(); setAppealingFor(project.id); }} style={{ padding: '6px 14px', backgroundColor: 'transparent', color: D.gold, border: '1px solid rgba(201,168,76,0.4)', borderRadius: '10px', cursor: 'pointer', fontWeight: 700, fontSize: '0.8em' }}>Submit Appeal</button>
                                    ) : (
                                        <div style={{ marginTop: '4px' }}>
                                            <div style={{ fontSize: '0.75em', fontWeight: 700, color: D.gold }}>Appeal Status: {project.appeal.status}</div>
                                            <p style={{ margin: 0, color: D.muted2, fontSize: '0.82em', fontStyle: 'italic' }}>{project.appeal.message}</p>
                                        </div>
                                    )}
                                </div>
                            )}
                            <div style={{ marginTop: '10px' }}><span style={{ color: D.muted2, fontSize: '0.78em' }}>Created: {project.createdAt}</span></div>
                        </div>
                    ))}
                </div>

                {/* ── OPTIMIZED WIDE MODAL ── */}
                {isFormOpen && (
                    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                        <div style={{ backgroundColor: D.black2, border: `1px solid ${D.border}`, borderTop: `4px solid ${D.gold}`, padding: '35px', borderRadius: D.radiusLg, width: '95%', maxWidth: '850px', maxHeight: '95vh', overflowY: 'auto', boxSizing: 'border-box' }}>
                            <h3 style={{ margin: '0 0 25px 0', fontFamily: D.fontDisplay, color: D.white, fontWeight: 700, fontSize: '1.4rem' }}>{editingProject ? 'Edit Project' : 'Add New Project'}</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                <div style={{ display: 'flex', gap: '20px' }}>
                                    <div style={{ flex: 1 }}><label style={labelStyle}>Project Title *</label><input type="text" name="title" value={form.title} onChange={handleFormChange} style={inputStyle} /></div>
                                    <div style={{ flex: 1 }}><label style={labelStyle}>Course *</label><select name="course" value={form.course} onChange={handleFormChange} style={{ ...inputStyle, cursor: 'pointer' }}><option value="">Select a course</option><option value="Bachelor Project">Bachelor Project</option>{allCourses.map(c => <option key={c.id} value={`${c.code}: ${c.name}`}>{c.code}: {c.name}</option>)}</select></div>
                                </div>
                                <div style={{ display: 'flex', gap: '20px' }}>
                                    <div style={{ flex: 1 }}><label style={labelStyle}>Programming Languages *</label><input type="text" name="programmingLanguages" value={form.programmingLanguages} onChange={handleFormChange} style={inputStyle} /></div>
                                    <div style={{ flex: 1 }}><label style={labelStyle}>GitHub Link *</label><input type="text" name="githubLink" value={form.githubLink} onChange={handleFormChange} style={inputStyle} /></div>
                                </div>
                                <div style={{ display: 'flex', gap: '20px' }}>
                                    <div style={{ flex: 1 }}><label style={labelStyle}>Project Report Link</label><input type="text" name="reportLink" value={form.reportLink} onChange={handleFormChange} style={inputStyle} /></div>
                                    <div style={{ flex: 1 }}><label style={labelStyle}>Demo Video Link *</label><input type="text" name="demoVideoLink" value={form.demoVideoLink} onChange={handleFormChange} style={inputStyle} /></div>
                                </div>
                                <div style={{ display: 'flex', gap: '20px' }}>
                                    <div style={{ flex: 1 }}><label style={labelStyle}>Visibility</label><select name="visibility" value={form.visibility} onChange={handleFormChange} style={inputStyle}><option value="public">🌐 Public</option><option value="private">🔒 Private</option></select></div>
                                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', marginTop: '22px' }}><div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '11px 14px', backgroundColor: D.black3, borderRadius: '14px', border: `1px solid ${D.border}`, width: '100%' }}><input type="checkbox" name="showOnPortfolio" id="showOnPortfolio" checked={form.showOnPortfolio !== false} onChange={handleFormChange} style={{ width: '18px', height: '18px', accentColor: D.gold }} /><label htmlFor="showOnPortfolio" style={{ color: D.white, fontSize: '0.85rem', fontWeight: 600 }}>📌 Show on public showcase</label></div></div>
                                </div>
                                {formError && <div style={{ color: D.red, fontWeight: 600, fontSize: '0.85em' }}>{formError}</div>}

                                {/* ── EQUAL SIZED BUTTONS ON THE RIGHT ── */}
                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '20px' }}>
                                    <button onClick={() => { setIsFormOpen(false); setEditingProject(null); }} style={{ width: '160px', padding: '12px', backgroundColor: 'transparent', color: D.white, border: `1px solid ${D.border}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
                                    <button onClick={handleSubmit} style={{ width: '160px', padding: '12px', backgroundColor: D.gold, color: D.black, border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700 }}>{editingProject ? 'Save Changes' : 'Create Project'}</button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default StudentProjects;