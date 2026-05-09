import React, { useState, useEffect } from 'react';

function CourseRequests({ user, onBack, lightMode = false }) {
    const D = lightMode ? {
        black: '#F7F4ED', black2: '#FFFFFF', black3: '#EFF0E8',
        border: '#DEDAD0', gold: '#A67C1E',
        white: '#1A1714', muted: '#6E6659',
        green: '#1A6B3C', red: '#B91C1C',
        fontDisplay: "'Lora', Georgia, serif",
        fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
        radius: '14px', radiusLg: '20px',
    } : {
        black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
        border: '#303030', gold: '#C9A84C',
        white: '#F9F6EE', muted: '#888070',
        green: '#4CAF76', red: '#D94F4F',
        fontDisplay: "'Lora', Georgia, serif",
        fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
        radius: '14px', radiusLg: '20px',
    };

    const [courseRequests, setCourseRequests] = useState([]);

    useEffect(() => {
        const reqs = JSON.parse(localStorage.getItem('guc_course_requests')) || [];
        const pendingOnly = reqs.filter(r => r.status === 'pending');
        setCourseRequests(pendingOnly);

        // Mark all as seen
        const maxId = reqs.length > 0 ? Math.max(...reqs.map(r => r.id)) : 0;
        localStorage.setItem('guc_course_requests_last_seen', maxId.toString());
    }, []);

    const handleAccept = (req) => {
        const allReqs = JSON.parse(localStorage.getItem('guc_course_requests')) || [];
        const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];

        const updatedReqs = allReqs.map(r =>
            r.id === req.id ? { ...r, status: 'approved' } : r
        );
        localStorage.setItem('guc_course_requests', JSON.stringify(updatedReqs));

        const updatedUsers = allUsers.map(u => {
            if (u.email === req.instructorEmail) {
                const currentData = u.profileData || {};
                const currentCourses = currentData.linkedCourses || ['Bachelor Project'];
                let newCourses;
                if (req.type === 'link') {
                    newCourses = currentCourses.includes(req.course) ? currentCourses : [...currentCourses, req.course];
                } else {
                    newCourses = currentCourses.filter(c => c !== req.course);
                }
                return { ...u, profileData: { ...currentData, linkedCourses: newCourses } };
            }
            return u;
        });
        localStorage.setItem('guc_users', JSON.stringify(updatedUsers));
        setCourseRequests(prev => prev.filter(r => r.id !== req.id));
    };

    const handleReject = (req) => {
        const allReqs = JSON.parse(localStorage.getItem('guc_course_requests')) || [];
        const updatedReqs = allReqs.map(r =>
            r.id === req.id ? { ...r, status: 'rejected' } : r
        );
        localStorage.setItem('guc_course_requests', JSON.stringify(updatedReqs));
        setCourseRequests(prev => prev.filter(r => r.id !== req.id));
    };

    return (
        <div style={{ padding: '40px 20px', display: 'flex', justifyContent: 'center', fontFamily: D.fontBody, backgroundColor: D.black, minHeight: '100vh' }}>
            <div style={{ width: '100%', maxWidth: '1000px' }}>

                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '30px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', color: D.muted, fontFamily: D.fontBody, fontSize: '0.95em', fontWeight: 'bold' }}>
                            ← Back
                        </button>
                        <h2 style={{ margin: 0, color: D.white, fontFamily: D.fontBody }}>Course Link Requests</h2>
                    </div>
                    <span style={{ backgroundColor: 'rgba(201,168,76,0.1)', color: D.gold, padding: '4px 12px', borderRadius: '12px', fontSize: '0.8em', fontWeight: 700, border: `1px solid rgba(201,168,76,0.2)` }}>
                        {courseRequests.length} pending
                    </span>
                </div>

                {/* Requests List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {courseRequests.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '60px', color: D.muted, fontStyle: 'italic', backgroundColor: D.black2, borderRadius: D.radiusLg, border: `1px solid ${D.border}` }}>
                            No pending requests at the moment.
                        </div>
                    ) : (
                        courseRequests.map((req) => (
                            <div key={req.id} style={{ padding: '20px', borderRadius: D.radiusLg, border: `1px solid ${D.border}`, backgroundColor: D.black2, borderLeft: `4px solid ${D.gold}` }}>

                                {/* Instructor info */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                                    <div>
                                        <p style={{ margin: '0 0 4px 0', fontWeight: 700, color: D.white, fontSize: '1em' }}>{req.instructorName}</p>
                                        <p style={{ margin: 0, color: D.muted, fontSize: '0.85em' }}>{req.instructorEmail}</p>
                                    </div>
                                    <span style={{ fontSize: '0.78em', padding: '4px 10px', borderRadius: '12px', fontWeight: 700, backgroundColor: 'rgba(201,168,76,0.1)', color: D.gold, border: `1px solid rgba(201,168,76,0.2)` }}>
                                        Pending
                                    </span>
                                </div>

                                {/* Request details */}
                                <p style={{ margin: '0 0 16px 0', fontSize: '0.9em', color: D.muted, backgroundColor: D.black3, padding: '10px 14px', borderRadius: '8px' }}>
                                    Wants to <strong style={{ color: D.white }}>{req.type}</strong> course: <strong style={{ color: D.gold }}>{req.course}</strong>
                                </p>

                                {/* Action buttons */}
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <button onClick={() => handleReject(req)} style={{ flex: 1, padding: '10px', backgroundColor: 'transparent', color: D.red, border: `1px solid ${D.red}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontSize: '0.85em', fontFamily: D.fontBody }}>
                                        Reject
                                    </button>
                                    <button onClick={() => handleAccept(req)} style={{ flex: 1, padding: '10px', backgroundColor: D.green, color: D.black, border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontSize: '0.85em', fontFamily: D.fontBody }}>
                                        Accept
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}

export default CourseRequests;