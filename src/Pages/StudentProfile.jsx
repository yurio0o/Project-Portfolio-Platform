import React, { useState, useEffect } from 'react';

function StudentProjects({ user, onBack }) {
    const [projects, setProjects] = useState([]);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingProject, setEditingProject] = useState(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState(null);
    const [successMessage, setSuccessMessage] = useState('');

    const emptyForm = {
        title: '',
        course: '',
        githubLink: '',
        reportLink: '',
        programmingLanguages: '',
        demoVideoLink: '',
        visibility: 'public',
        thesisDraft: null,
        thesisDraftName: ''
    };
    const [form, setForm] = useState(emptyForm);
    const [formError, setFormError] = useState('');

    const accentColor = '#0056b3';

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
        setForm({ ...form, [e.target.name]: e.target.value });
        setFormError('');
    };

    const isValidUrl = (string) => {
        try {
            new URL(string);
            return true;
        } catch (_) {
            return false;
        }
    };

    const handleSubmit = () => {
        if (!form.title.trim()) { setFormError('Project title is required.'); return; }
        if (!form.course) { setFormError('Please select a course.'); return; }

        if (form.githubLink && !isValidUrl(form.githubLink)) { setFormError('Please enter a valid GitHub URL (including http/https).'); return; }
        if (form.reportLink && !isValidUrl(form.reportLink)) { setFormError('Please enter a valid Project Report URL (including http/https).'); return; }
        if (form.demoVideoLink && !isValidUrl(form.demoVideoLink)) { setFormError('Please enter a valid Demo Video URL (including http/https).'); return; }

        let updatedProjects = [...projects];

        if (editingProject) {
            // Update existing project
            updatedProjects = updatedProjects.map(p => p.id === editingProject.id ? { ...form, id: p.id, createdAt: p.createdAt } : p);
            saveToStorage(updatedProjects);
            setSuccessMessage('Project updated successfully!');
        } else {
            // --- NEW LOGIC: Make old Bachelor Projects private ---
            if (form.course === 'Bachelor Project') {
                updatedProjects = updatedProjects.map(p => 
                    p.course === 'Bachelor Project' ? { ...p, visibility: 'private' } : p
                );
            }
            // -----------------------------------------------------

            const newProject = { ...form, id: Date.now(), createdAt: new Date().toLocaleDateString('en-GB') };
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
        setForm({ ...project });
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
        const updated = projects.map(p => p.id === id ? { ...p, visibility: p.visibility === 'public' ? 'private' : 'public' } : p);
        saveToStorage(updated);
    };

    return (
        <div style={{ padding: '40px 20px', display: 'flex', justifyContent: 'center', fontFamily: "'Space Grotesk', sans-serif" }}>
            <div style={{ width: '100%', maxWidth: '680px' }}>

                {/* Header */}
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

                {/* Add Project Button */}
                <button
                    onClick={() => { setForm(emptyForm); setEditingProject(null); setIsFormOpen(true); setFormError(''); }}
                    style={{ width: '100%', padding: '14px', backgroundColor: accentColor, color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif", fontSize: '1em', marginBottom: '24px' }}
                >
                    + Add New Project
                </button>

                {/* Projects List */}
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
                                        {/* Visibility Toggle */}
                                        <button
                                            onClick={() => toggleVisibility(project.id)}
                                            style={{ fontSize: '0.75em', padding: '4px 10px', borderRadius: '8px', border: `1px solid ${project.visibility === 'public' ? '#28a745' : '#aaa'}`, backgroundColor: project.visibility === 'public' ? 'rgba(40,167,69,0.08)' : '#f9fafb', color: project.visibility === 'public' ? '#28a745' : '#666', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}
                                        >
                                            {project.visibility === 'public' ? '🌐 Public' : '🔒 Private'}
                                        </button>
                                        <button onClick={() => handleEdit(project)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: accentColor, fontWeight: 'bold', fontSize: '0.85em', fontFamily: "'Space Grotesk', sans-serif" }}>Edit</button>
                                        <button onClick={() => setConfirmDeleteId(project.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#dc3545', fontWeight: 'bold', fontSize: '0.85em', fontFamily: "'Space Grotesk', sans-serif" }}>Delete</button>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.88em', color: '#555' }}>
                                    {project.programmingLanguages && <span>🛠 {project.programmingLanguages}</span>}
                                    {project.githubLink && <a href={project.githubLink} target="_blank" rel="noreferrer" style={{ color: accentColor, textDecoration: 'none' }}>🔗 GitHub</a>}
                                    {project.reportLink && <a href={project.reportLink} target="_blank" rel="noreferrer" style={{ color: accentColor, textDecoration: 'none' }}>📄 Project Report</a>}
                                    {project.demoVideoLink && <a href={project.demoVideoLink} target="_blank" rel="noreferrer" style={{ color: accentColor, textDecoration: 'none' }}>🎬 Demo Video</a>}
                                    
                                    {/* Display Attached Thesis Draft */}
                                    {project.course === 'Bachelor Project' && project.thesisDraft && (
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '4px', color: '#10B981', fontWeight: 'bold' }}>
                                            📄 Thesis Draft Attached ({project.thesisDraftName})
                                        </span>
                                    )}

                                    <span style={{ color: '#aaa', fontSize: '0.85em', marginTop: '4px' }}>Created: {project.createdAt}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Form Modal */}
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

                                {/* Dynamic Thesis Draft Field specifically for Bachelor Projects */}
                                {form.course === 'Bachelor Project' && (
                                    <div style={{ padding: '12px', border: '1px dashed #cbd5e1', borderRadius: '8px', backgroundColor: '#f8fafc' }}>
                                        <label style={{ display: 'block', marginBottom: '6px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>Thesis Draft (PDF) - Requirement</label>
                                        
                                        {/* Using actual File Reader implementation as requested */}
                                        <input type="file" accept=".pdf" onChange={(e) => {
                                            const file = e.target.files[0];
                                            if (!file) return;
                                            const reader = new FileReader();
                                            reader.onloadend = () => {
                                                setForm(prev => ({ ...prev, thesisDraft: reader.result, thesisDraftName: file.name }));
                                            };
                                            reader.readAsDataURL(file);
                                        }} style={{ width: '100%', fontSize: '0.85em', color: '#666', boxSizing: 'border-box' }} />
                                        
                                        {form.thesisDraftName && <p style={{ margin: '8px 0 0 0', fontSize: '0.85em', color: '#10B981', fontWeight: 'bold' }}>📄 {form.thesisDraftName}</p>}
                                    </div>
                                )}

                                <div>
                                    <label style={{ display: 'block', marginBottom: '6px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>Programming Languages</label>
                                    <input type="text" name="programmingLanguages" value={form.programmingLanguages} onChange={handleFormChange} placeholder="e.g. Python, React, Node.js" style={{ width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box' }} />
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '6px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>GitHub Link</label>
                                    <input type="text" name="githubLink" value={form.githubLink} onChange={handleFormChange} placeholder="https://github.com/..." style={{ width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box' }} />
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '6px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>Project Report Link</label>
                                    <input type="text" name="reportLink" value={form.reportLink} onChange={handleFormChange} placeholder="https://drive.google.com/..." style={{ width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box' }} />
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '6px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>Demo Video Link</label>
                                    <input type="text" name="demoVideoLink" value={form.demoVideoLink} onChange={handleFormChange} placeholder="https://youtube.com/..." style={{ width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box' }} />
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '6px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>Visibility</label>
                                    <select name="visibility" value={form.visibility} onChange={handleFormChange} style={{ width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box' }}>
                                        <option value="public">🌐 Public — visible to everyone</option>
                                        <option value="private">🔒 Private — only visible to you</option>
                                    </select>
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
            </div>
        </div>
    );
}

export default StudentProjects;
