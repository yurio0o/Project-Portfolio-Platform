import React, { useState, useEffect } from 'react';

function CourseManagement({ user, onBack }) {
    const accentColor = '#6366F1';

    const D = {
        black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
        border: '#303030', gold: '#C9A84C',
        white: '#F9F6EE', muted: '#888070',
        green: '#4CAF76', red: '#D94F4F',
        fontDisplay: "'Lora', Georgia, serif",
        fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
        radius: '14px', radiusLg: '20px',
    };

    // States
    const [courses, setCourses] = useState([]);
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [editingCourse, setEditingCourse] = useState(null);
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [courseName, setCourseName] = useState('');
    const [courseCode, setCourseCode] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Load courses when page opens
    useEffect(() => {
        const stored = JSON.parse(localStorage.getItem('guc_courses')) || [];
        setCourses(stored);
    }, []);

    // --- CREATE ---
    const handleAddCourse = () => {
        setError('');
        if (!courseName || !courseCode) {
            setError('Please fill in both fields.');
            return;
        }
        const alreadyExists = courses.some(c => c.code.toLowerCase() === courseCode.toLowerCase());
        if (alreadyExists) {
            setError('A course with this code already exists.');
            return;
        }
        const newCourse = { id: Date.now(), name: courseName, code: courseCode };
        const updated = [...courses, newCourse];
        localStorage.setItem('guc_courses', JSON.stringify(updated));
        setCourses(updated);
        setSuccess('Course created successfully!');
        setCourseName('');
        setCourseCode('');
        setTimeout(() => {
            setIsAddOpen(false);
            setSuccess('');
        }, 1500);
    };

    // --- EDIT ---
    const openEdit = (course) => {
        setEditingCourse(course);
        setCourseName(course.name);
        setCourseCode(course.code);
        setError('');
    };

    const handleEditCourse = () => {
        setError('');
        if (!courseName || !courseCode) {
            setError('Please fill in both fields.');
            return;
        }
        const updated = courses.map(c =>
            c.id === editingCourse.id ? { ...c, name: courseName, code: courseCode } : c
        );
        localStorage.setItem('guc_courses', JSON.stringify(updated));
        setCourses(updated);
        setSuccess('Course updated successfully!');
        setTimeout(() => {
            setEditingCourse(null);
            setSuccess('');
            setCourseName('');
            setCourseCode('');
        }, 1500);
    };

    // --- DELETE ---
    const handleDeleteCourse = () => {
        const updated = courses.filter(c => c.id !== deleteConfirm.id);
        localStorage.setItem('guc_courses', JSON.stringify(updated));
        setCourses(updated);
        setDeleteConfirm(null);
    };

    const closeForm = () => {
        setIsAddOpen(false);
        setEditingCourse(null);
        setCourseName('');
        setCourseCode('');
        setError('');
        setSuccess('');
    };

    const inputStyle = {
        width: '100%', padding: '12px', borderRadius: D.radius,
        border: `1px solid ${D.border}`, backgroundColor: D.black3,
        color: D.white, fontFamily: D.fontBody, boxSizing: 'border-box', outline: 'none',
    };

    return (
        <div style={{ padding: '40px 20px', display: 'flex', justifyContent: 'center', fontFamily: D.fontBody, backgroundColor: D.black, minHeight: '100vh' }}>
            <div style={{ width: '100%', maxWidth: '1100px' }}>

                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '30px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', color: D.muted, display: 'flex', alignItems: 'center', gap: '5px', fontFamily: D.fontBody, fontSize: '0.95em', fontWeight: 700 }}>
                            ← Back
                        </button>
                        <h2 style={{ margin: 0, color: D.white, fontFamily: D.fontDisplay }}>Course Management</h2>
                    </div>
                    <button onClick={() => { setIsAddOpen(true); setError(''); setSuccess(''); }} style={{ padding: '10px 20px', backgroundColor: D.gold, color: D.black, border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.9em' }}>
                        + Add Course
                    </button>
                </div>

                {/* Course List */}
                <div style={{ backgroundColor: D.black2, borderRadius: D.radiusLg, border: `1px solid ${D.border}`, overflow: 'hidden', boxShadow: '0 4px 24px rgba(0,0,0,0.3)' }}>

                    {/* Table Header */}
                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 2fr', padding: '12px 20px', backgroundColor: D.black3, borderBottom: `1px solid ${D.border}` }}>
                        <span style={{ fontWeight: 700, color: D.muted, fontSize: '0.78em', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Course Name</span>
                        <span style={{ fontWeight: 700, color: D.muted, fontSize: '0.78em', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Course Code</span>
                        <span style={{ fontWeight: 700, color: D.muted, fontSize: '0.78em', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'right' }}>Actions</span>
                    </div>

                    {/* Table Rows */}
                    {courses.length === 0 ? (
                        <div style={{ padding: '40px', textAlign: 'center', color: D.muted, fontStyle: 'italic' }}>
                            No courses created yet. Click "+ Add Course" to get started.
                        </div>
                    ) : (
                        courses.map((course, index) => (
                            <div key={course.id} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 2fr', padding: '16px 20px', borderBottom: index < courses.length - 1 ? `1px solid ${D.border}` : 'none', alignItems: 'center' }}>
                                <span style={{ color: D.white, fontWeight: 500 }}>{course.name}</span>
                                <span style={{ color: D.gold, fontWeight: 700, backgroundColor: 'rgba(201,168,76,0.1)', padding: '3px 10px', borderRadius: '8px', fontSize: '0.9em', display: 'inline-block', border: '1px solid rgba(201,168,76,0.25)' ,width: '150px'}}>{course.code}</span>
                                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                   <button onClick={() => openEdit(course)} style={{ padding: '8px 24px', minWidth: '90px', backgroundColor: 'transparent', color: D.gold, border: `1px solid ${D.gold}`, borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.82em', fontFamily: D.fontBody }}>
                                    Edit
                                    </button>

                                    <button onClick={() => setDeleteConfirm(course)} style={{ padding: '8px 24px', minWidth: '90px', backgroundColor: 'transparent', color: '#dc3545', border: '1px solid #dc3545', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.82em', fontFamily: "'Space Grotesk', sans-serif" }}>
                                        Delete
                                        </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Add / Edit Modal */}
            {(isAddOpen || editingCourse) && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div style={{ backgroundColor: D.black2, padding: '30px', borderRadius: D.radiusLg, borderTop: `3px solid ${D.gold}`, width: '90%', maxWidth: '420px', boxShadow: '0 20px 60px rgba(0,0,0,0.5)', boxSizing: 'border-box', border: `1px solid ${D.border}` }}>
                        <h3 style={{ marginTop: 0, marginBottom: '20px', color: D.white, fontFamily: D.fontBody }}>
                            {editingCourse ? 'Edit Course' : 'Add New Course'}
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '6px', color: D.muted, fontSize: '0.78em', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Course Name</label>
                                <input type="text" placeholder="e.g. Introduction to Computer Science" value={courseName} onChange={(e) => setCourseName(e.target.value)} style={inputStyle} />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '6px', color: D.muted, fontSize: '0.78em', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Course Code</label>
                                <input type="text" placeholder="e.g. CSEN101" value={courseCode} onChange={(e) => setCourseCode(e.target.value)} style={inputStyle} />
                            </div>
                            {error && <p style={{ color: D.red, margin: '0', fontWeight: 700, fontSize: '0.85em' }}>{error}</p>}
                            {success && <p style={{ color: D.green, margin: '0', fontWeight: 700, fontSize: '0.85em' }}>{success}</p>}
                            <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                                <button onClick={closeForm} style={{ flex: 1, padding: '12px', backgroundColor: 'transparent', color: D.muted, border: `1px solid ${D.border}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 500, fontFamily: D.fontBody }}>Cancel</button>
                                <button onClick={editingCourse ? handleEditCourse : handleAddCourse} style={{ flex: 1, padding: '12px', backgroundColor: D.gold, color: D.black, border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>
                                    {editingCourse ? 'Save Changes' : 'Create Course'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteConfirm && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div style={{ backgroundColor: D.black2, padding: '30px', borderRadius: D.radiusLg, borderTop: `3px solid ${D.red}`, width: '90%', maxWidth: '400px', boxShadow: '0 20px 60px rgba(0,0,0,0.5)', textAlign: 'center', border: `1px solid ${D.border}` }}>
                        <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: 'rgba(217,79,79,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.red, margin: '0 auto 20px' }}>
                            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M3 6h18"></path>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            </svg>
                        </div>
                        <h3 style={{ marginTop: 0, marginBottom: '10px', color: D.white, fontFamily: D.fontBody }}>Delete Course?</h3>
                        <p style={{ color: D.muted, marginBottom: '25px', fontSize: '0.95em', lineHeight: '1.5' }}>
                            Are you sure you want to delete <strong style={{ color: D.white }}>{deleteConfirm.name}</strong> ({deleteConfirm.code})? This cannot be undone.
                        </p>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button onClick={() => setDeleteConfirm(null)} style={{ flex: 1, padding: '12px', border: `1px solid ${D.border}`, backgroundColor: 'transparent', color: D.muted, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>Cancel</button>
                            <button onClick={handleDeleteCourse} style={{ flex: 1, padding: '12px', border: 'none', backgroundColor: D.red, color: 'white', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default CourseManagement;
