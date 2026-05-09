import React, { useState, useEffect } from 'react';

function EmployerApplications({ user, onBack, lightMode = false }) {
    const D = lightMode ? {
        black: '#F7F4ED', black2: '#FFFFFF', black3: '#EFF0E8',
        border: '#DEDAD0', gold: '#A67C1E',
        white: '#1A1714', muted: '#6E6659', muted2: '#ABA498',
        green: '#1A6B3C', red: '#B91C1C',
        fontDisplay: "'Lora', Georgia, serif",
        fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
        radius: '14px', radiusLg: '20px',
    } : {
        black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
        border: '#303030', gold: '#C9A84C',
        white: '#F9F6EE', muted: '#888070', muted2: '#5A554A',
        green: '#4CAF76', red: '#D94F4F',
        fontDisplay: "'Lora', Georgia, serif",
        fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
        radius: '14px', radiusLg: '20px',
    };

    const [employersList, setEmployersList] = useState([]);
    const [selectedEmployer, setSelectedEmployer] = useState(null);
    const [isApproveSuccessOpen, setIsApproveSuccessOpen] = useState(false);
    const [isRejectConfirmOpen, setIsRejectConfirmOpen] = useState(false);
    const [viewingDocument, setViewingDocument] = useState(null);

    useEffect(() => {
        loadEmployers();
    }, []);

    const loadEmployers = () => {
        const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const pending = allUsers.filter(u => u.role === 'Employer' && u.applicationStatus !== 'Approved');
        setEmployersList(pending);
    };

    const handleApprove = () => {
        const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const updated = allUsers.map(u =>
            u.email === selectedEmployer.email ? { ...u, applicationStatus: 'Approved' } : u
        );
        localStorage.setItem('guc_users', JSON.stringify(updated));
        setEmployersList(updated.filter(u => u.role === 'Employer' && u.applicationStatus !== 'Approved'));
        setIsApproveSuccessOpen(true);
    };

    const handleReject = () => {
        const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const updated = allUsers.filter(u => u.email !== selectedEmployer.email);
        localStorage.setItem('guc_users', JSON.stringify(updated));
        setEmployersList(updated.filter(u => u.role === 'Employer' && u.applicationStatus !== 'Approved'));
        setSelectedEmployer(null);
        setIsRejectConfirmOpen(false);
    };

    const handleDownload = (fileName) => {
        const companyName = selectedEmployer?.employerData?.companyName || selectedEmployer?.email;
        const fileContent = `Simulated document download.\n\nDocument: ${fileName}\nCompany: ${companyName}\nStatus: Pending`;
        const blob = new Blob([fileContent], { type: 'text/plain' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `${fileName}_simulated.txt`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div style={{ padding: '40px 20px', display: 'flex', justifyContent: 'center', fontFamily: D.fontBody, backgroundColor: D.black, minHeight: '100vh' }}>
            <div style={{ width: '100%', maxWidth: '1000px' }}>

                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '30px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <button onClick={selectedEmployer ? () => setSelectedEmployer(null) : onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', color: D.muted, fontFamily: D.fontBody, fontSize: '0.95em', fontWeight: 'bold' }}>
                            ← {selectedEmployer ? 'Back to List' : 'Back'}
                        </button>
                        <h2 style={{ margin: 0, color: D.white }}>
                            {selectedEmployer ? selectedEmployer.companyName || selectedEmployer.email : 'Employer Applications'}
                        </h2>
                    </div>
                    {!selectedEmployer && (
                        <span style={{ backgroundColor: 'rgba(201,168,76,0.1)', color: D.gold, padding: '4px 12px', borderRadius: '12px', fontSize: '0.8em', fontWeight: 700, border: `1px solid rgba(201,168,76,0.2)` }}>
                            {employersList.length} pending
                        </span>
                    )}
                </div>

                {/* LIST VIEW */}
                {!selectedEmployer && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {employersList.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '60px', color: D.muted, fontStyle: 'italic', backgroundColor: D.black2, borderRadius: D.radiusLg, border: `1px solid ${D.border}` }}>
                                No pending employer applications.
                            </div>
                        ) : (
                            employersList.map((emp, index) => {
                                const companyName = emp.employerData?.companyName || emp.companyName || emp.name || 'Company Name Not Set';
                                return (
                                    <div key={index} style={{ padding: '20px', borderRadius: D.radiusLg, border: `1px solid ${D.border}`, backgroundColor: D.black2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <p style={{ margin: '0 0 4px 0', fontWeight: 700, color: D.white, fontSize: '1em' }}>{companyName}</p>
                                            <p style={{ margin: 0, color: D.muted, fontSize: '0.85em' }}>{emp.email}</p>
                                        </div>
                                        <button onClick={() => setSelectedEmployer(emp)} style={{ padding: '8px 16px', backgroundColor: 'transparent', color: D.gold, border: `1px solid ${D.gold}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontSize: '0.85em', fontFamily: D.fontBody }}>
                                            Review
                                        </button>
                                    </div>
                                );
                            })
                        )}
                    </div>
                )}

                {/* DETAIL VIEW */}
                {selectedEmployer && (
                    <div style={{ backgroundColor: D.black2, borderRadius: D.radiusLg, border: `1px solid ${D.border}`, padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

                        {/* Company info */}
                        <div style={{ paddingBottom: '20px', borderBottom: `1px solid ${D.border}` }}>
                            <h3 style={{ margin: '0 0 5px 0', color: D.white, fontFamily: D.fontDisplay }}>
                                {selectedEmployer.employerData?.companyName || selectedEmployer.companyName || 'Company Name Not Set'}
                            </h3>
                            <p style={{ margin: 0, color: D.muted }}>{selectedEmployer.email}</p>
                        </div>

                        {/* Biography */}
                        <div>
                            <span style={{ display: 'block', color: D.muted, fontWeight: 700, marginBottom: '8px', fontSize: '0.78em', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Company Biography</span>
                            <p style={{ margin: 0, color: selectedEmployer.employerData?.biography ? D.white : D.muted2, lineHeight: '1.6', fontSize: '0.95em' }}>
                                {selectedEmployer.employerData?.biography || 'No biography provided.'}
                            </p>
                        </div>

                        {/* Contact Info */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '15px', borderBottom: `1px dashed ${D.border}` }}>
                            <span style={{ color: D.muted, fontWeight: 700, fontSize: '0.9em' }}>Contact Info</span>
                            <span style={{ color: selectedEmployer.employerData?.contactInfo ? D.white : D.muted2, fontSize: '0.9em' }}>
                                {selectedEmployer.employerData?.contactInfo || 'Not specified'}
                            </span>
                        </div>

                        {/* Address */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '15px', borderBottom: `1px dashed ${D.border}` }}>
                            <span style={{ color: D.muted, fontWeight: 700, fontSize: '0.9em' }}>Address</span>
                            <span style={{ color: selectedEmployer.employerData?.address ? D.white : D.muted2, fontSize: '0.9em' }}>
                                {selectedEmployer.employerData?.address || 'Not specified'}
                            </span>
                        </div>

                        {/* Documents */}
                        <div style={{ padding: '15px', backgroundColor: D.black3, borderRadius: D.radius, border: `1px solid ${D.border}` }}>
                            <span style={{ display: 'block', color: D.muted, fontWeight: 700, marginBottom: '10px', fontSize: '0.78em', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Uploaded Documents</span>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>

                                {/* Verification Doc */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: D.black2, padding: '10px', borderRadius: '8px', border: `1px solid ${D.border}` }}>
                                    <span style={{ color: selectedEmployer.verificationDocName ? D.white : D.muted2, fontSize: '0.9em' }}>
                                        📄 {selectedEmployer.verificationDocName || 'No document uploaded'}
                                    </span>
                                    {selectedEmployer.verificationDocName && (
                                        <div style={{ display: 'flex', gap: '10px' }}>
                                            <button onClick={() => setViewingDocument(selectedEmployer.verificationDocName)} style={{ background: 'none', border: 'none', color: D.gold, cursor: 'pointer', fontWeight: 700, fontSize: '0.85em', fontFamily: D.fontBody }}>View</button>
                                            <button onClick={() => handleDownload(selectedEmployer.verificationDocName)} style={{ background: 'none', border: 'none', color: D.green, cursor: 'pointer', fontWeight: 700, fontSize: '0.85em', fontFamily: D.fontBody }}>Download</button>
                                        </div>
                                    )}
                                </div>

                            </div>
                        </div>

                        {/* Action buttons */}
                        <div style={{ display: 'flex', gap: '10px', paddingTop: '10px', borderTop: `1px solid ${D.border}` }}>
                            <button onClick={() => setIsRejectConfirmOpen(true)} style={{ flex: 1, padding: '12px', backgroundColor: 'transparent', color: D.red, border: `1px solid ${D.red}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>
                                Reject Application
                            </button>
                            <button onClick={handleApprove} style={{ flex: 1, padding: '12px', backgroundColor: D.green, color: D.black, border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>
                                Approve Employer
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Approve Success Modal */}
            {isApproveSuccessOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div style={{ backgroundColor: D.black2, padding: '30px', borderRadius: D.radiusLg, borderTop: `3px solid ${D.green}`, width: '90%', maxWidth: '400px', textAlign: 'center', border: `1px solid ${D.border}` }}>
                        <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: 'rgba(76,175,118,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.green, margin: '0 auto 20px' }}>
                            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12"></polyline>
                            </svg>
                        </div>
                        <h3 style={{ marginTop: 0, color: D.white }}>Approved!</h3>
                        <p style={{ color: D.muted, marginBottom: '25px', lineHeight: '1.5' }}>Employer application successfully approved.</p>
                        <button onClick={() => { setIsApproveSuccessOpen(false); setSelectedEmployer(null); }} style={{ width: '100%', padding: '12px', backgroundColor: D.green, color: D.black, border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>
                            OK
                        </button>
                    </div>
                </div>
            )}

            {/* Reject Confirm Modal */}
            {isRejectConfirmOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div style={{ backgroundColor: D.black2, padding: '30px', borderRadius: D.radiusLg, borderTop: `3px solid ${D.red}`, width: '90%', maxWidth: '500px', textAlign: 'center', border: `1px solid ${D.border}` }}>
                        <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: 'rgba(217,79,79,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.red, margin: '0 auto 20px' }}>
                            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M3 6h18"></path>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            </svg>
                        </div>
                        <h3 style={{ marginTop: 0, color: D.white }}>Reject Application?</h3>
                        <p style={{ color: D.muted, marginBottom: '25px', lineHeight: '1.5' }}>This will permanently delete the employer's account. This cannot be undone.</p>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button onClick={() => setIsRejectConfirmOpen(false)} style={{ flex: 1, padding: '12px', backgroundColor: 'transparent', color: D.muted, border: `1px solid ${D.border}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>Cancel</button>
                            <button onClick={handleReject} style={{ flex: 1, padding: '12px', backgroundColor: D.red, color: 'white', border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>Reject</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Document Viewer Modal */}
            {viewingDocument && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.88)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1200 }}>
                    <div style={{ backgroundColor: D.black2, padding: '25px', borderRadius: D.radiusLg, width: '90%', maxWidth: '900px', height: '75vh', display: 'flex', flexDirection: 'column', border: `1px solid ${D.border}` }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${D.border}`, paddingBottom: '15px', marginBottom: '20px' }}>
                            <div>
                                <h3 style={{ margin: '0 0 5px 0', color: D.white }}>Document Viewer</h3>
                                <p style={{ margin: 0, color: D.muted, fontSize: '0.9em' }}>{viewingDocument}</p>
                            </div>
                            <button onClick={() => setViewingDocument(null)} style={{ background: 'none', border: 'none', fontSize: '2em', cursor: 'pointer', color: D.muted }}>&times;</button>
                        </div>
                        <div style={{ flex: 1, backgroundColor: D.black3, borderRadius: D.radius, border: `2px dashed ${D.border}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '20px' }}>
                            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke={D.muted} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '20px' }}>
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                <polyline points="14 2 14 8 20 8"></polyline>
                            </svg>
                            <h4 style={{ margin: '0 0 10px 0', color: D.white }}>Previewing: {viewingDocument}</h4>
                            <p style={{ margin: 0, color: D.muted, fontSize: '0.95em', maxWidth: '450px', lineHeight: '1.5' }}>
                                This is a prototype. In production, the actual file would render here.
                            </p>
                            <button onClick={() => handleDownload(viewingDocument)} style={{ marginTop: '25px', padding: '10px 20px', backgroundColor: D.gold, color: D.black, border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>
                                Download Instead
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default EmployerApplications;