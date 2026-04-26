import React, { useState, useEffect } from 'react';

function CourseManagement({ user, onBack }) {
    const accentColor = '#6366F1';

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

    return (
        <div style={{ padding: '40px 20px', display: 'flex', justifyContent: 'center', fontFamily: "'Space Grotesk', sans-serif" }}>
            <div style={{ width: '100%', maxWidth: '700px' }}>

                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '30px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center', gap: '5px', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.95em', fontWeight: 'bold' }}>
                            ← Back
                        </button>
                        <h2 style={{ margin: 0, color: '#111' }}>Course Management</h2>
                    </div>
                    <button onClick={() => { setIsAddOpen(true); setError(''); setSuccess(''); }} style={{ padding: '10px 20px', backgroundColor: accentColor, color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.9em' }}>
                        + Add Course
                    </button>
                </div>

                {/* Course List */}
                <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #eaeaea', overflow: 'hidden', boxShadow: '0 4px 24px rgba(0,0,0,0.06)' }}>
                    
                    {/* Table Header */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', padding: '12px 20px', backgroundColor: '#f9fafb', borderBottom: '1px solid #eaeaea' }}>
                        <span style={{ fontWeight: 'bold', color: '#666', fontSize: '0.85em', textTransform: 'uppercase' }}>Course Name</span>
                        <span style={{ fontWeight: 'bold', color: '#666', fontSize: '0.85em', textTransform: 'uppercase' }}>Course Code</span>
                        <span style={{ fontWeight: 'bold', color: '#666', fontSize: '0.85em', textTransform: 'uppercase', textAlign: 'right' }}>Actions</span>
                    </div>

                    {/* Table Rows */}
                    {courses.length === 0 ? (
                        <div style={{ padding: '40px', textAlign: 'center', color: '#999', fontStyle: 'italic' }}>
                            No courses created yet. Click "+ Add Course" to get started.
                        </div>
                    ) : (
                        courses.map((course, index) => (
                            <div key={course.id} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', padding: '16px 20px', borderBottom: index < courses.length - 1 ? '1px solid #eaeaea' : 'none', alignItems: 'center' }}>
                                <span style={{ color: '#111', fontWeight: '500' }}>{course.name}</span>
                                <span style={{ color: accentColor, fontWeight: 'bold', backgroundColor: 'rgba(99,102,241,0.08)', padding: '3px 10px', borderRadius: '8px', fontSize: '0.9em', display: 'inline-block' }}>{course.code}</span>
                                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                    <button onClick={() => openEdit(course)} style={{ padding: '6px 14px', backgroundColor: 'transparent', color: accentColor, border: `1px solid ${accentColor}`, borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.82em', fontFamily: "'Space Grotesk', sans-serif" }}>
                                        Edit
                                    </button>
                                    <button onClick={() => setDeleteConfirm(course)} style={{ padding: '6px 14px', backgroundColor: 'transparent', color: '#dc3545', border: '1px solid #dc3545', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.82em', fontFamily: "'Space Grotesk', sans-serif" }}>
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
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div style={{ backgroundColor: '#ffffff', padding: '30px', borderRadius: '16px', width: '90%', maxWidth: '420px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', boxSizing: 'border-box' }}>
                        <h3 style={{ marginTop: 0, marginBottom: '20px', color: '#111' }}>
                            {editingCourse ? 'Edit Course' : 'Add New Course'}
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '6px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>Course Name</label>
                                <input type="text" placeholder="e.g. Introduction to Computer Science" value={courseName} onChange={(e) => setCourseName(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box' }} />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '6px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>Course Code</label>
                                <input type="text" placeholder="e.g. CSEN101" value={courseCode} onChange={(e) => setCourseCode(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box' }} />
                            </div>
                            {error && <p style={{ color: '#dc3545', margin: '0', fontWeight: 'bold', fontSize: '0.85em' }}>{error}</p>}
                            {success && <p style={{ color: '#28a745', margin: '0', fontWeight: 'bold', fontSize: '0.85em' }}>{success}</p>}
                            <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                                <button onClick={closeForm} style={{ flex: 1, padding: '12px', backgroundColor: '#ffffff', color: '#333', border: '1px solid #ddd', borderRadius: '8px', cursor: 'pointer', fontWeight: '500', fontFamily: "'Space Grotesk', sans-serif" }}>Cancel</button>
                                <button onClick={editingCourse ? handleEditCourse : handleAddCourse} style={{ flex: 1, padding: '12px', backgroundColor: accentColor, color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>
                                    {editingCourse ? 'Save Changes' : 'Create Course'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteConfirm && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div style={{ backgroundColor: '#ffffff', padding: '30px', borderRadius: '16px', width: '90%', maxWidth: '400px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', textAlign: 'center' }}>
                        <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: 'rgba(220,53,69,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#dc3545', margin: '0 auto 20px' }}>
                            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M3 6h18"></path>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            </svg>
                        </div>
                        <h3 style={{ marginTop: 0, marginBottom: '10px', color: '#111' }}>Delete Course?</h3>
                        <p style={{ color: '#666', marginBottom: '25px', fontSize: '0.95em', lineHeight: '1.5' }}>
                            Are you sure you want to delete <strong>{deleteConfirm.name}</strong> ({deleteConfirm.code})? This cannot be undone.
                        </p>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button onClick={() => setDeleteConfirm(null)} style={{ flex: 1, padding: '12px', border: '1px solid #ddd', backgroundColor: '#ffffff', color: '#333', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>Cancel</button>
                            <button onClick={handleDeleteCourse} style={{ flex: 1, padding: '12px', border: 'none', backgroundColor: '#dc3545', color: 'white', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default CourseManagement;