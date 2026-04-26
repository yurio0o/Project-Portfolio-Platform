import React, { useState } from 'react';

function AdminProfile({ user, onLogout, setCurrentView }) {
  // States for Create Admin
  const [isCreateAdminOpen, setIsCreateAdminOpen] = useState(false);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // States for Viewing Employers
  const [isViewEmployersOpen, setIsViewEmployersOpen] = useState(false);
  const [employersList, setEmployersList] = useState([]);
  const [selectedEmployer, setSelectedEmployer] = useState(null);

  // States for Custom Modals 
  const [isApproveSuccessOpen, setIsApproveSuccessOpen] = useState(false);
  const [isRejectConfirmOpen, setIsRejectConfirmOpen] = useState(false);
  
  // NEW STATE: Tracks the document currently being viewed
  const [viewingDocument, setViewingDocument] = useState(null);

  const accentColor = '#6366F1';

  const [isViewUsersOpen, setIsViewUsersOpen] = useState(false);
  const [usersList, setUsersList] = useState([]);

  const [isViewCourseRequestsOpen, setIsViewCourseRequestsOpen] = useState(false);
  const [courseRequests, setCourseRequests] = useState([]);
const [pendingRequestsCount, setPendingRequestsCount] = useState(() => {
    const reqs = JSON.parse(localStorage.getItem('guc_course_requests')) || [];
    const lastSeen = parseInt(localStorage.getItem('guc_course_requests_last_seen') || '0');
    const newCount = reqs.filter(r => r.status === 'pending' && r.id > lastSeen).length;
    return newCount;
  });

  // --- LOGIC: CREATE ADMIN ---
  const handleCreateAdmin = () => {
    setError('');
    setSuccess('');

    if (!newAdminEmail || !newAdminPassword) {
      setError('Please fill in all fields.');
      return;
    }

    if (!newAdminEmail.toLowerCase().endsWith('@guc.edu.eg')) {
      setError('Admin email must end with @guc.edu.eg');
      return;
    }

    const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const alreadyExists = existingUsers.some(u => u.email.toLowerCase() === newAdminEmail.toLowerCase());

    if (alreadyExists) {
      setError('An account with this email already exists.');
      return;
    }

    const newAdmin = {
      email: newAdminEmail,
      password: newAdminPassword,
      role: 'Administrator'
    };

    existingUsers.push(newAdmin);
    localStorage.setItem('guc_users', JSON.stringify(existingUsers));

    setSuccess(`Admin account created for ${newAdminEmail}`);
    setNewAdminEmail('');
    setNewAdminPassword('');
  };

  // --- LOGIC: FETCH EMPLOYERS ---
  const openEmployersList = () => {
    const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const employers = existingUsers.filter(u => u.role === 'Employer');
    setEmployersList(employers);
    setIsViewEmployersOpen(true);
    setSelectedEmployer(null); 
  };

  // --- LOGIC: APPROVE/REJECT EMPLOYER ---
  const handleApproveEmployer = () => {
    const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const updatedUsers = existingUsers.map(u => 
      u.email === selectedEmployer.email ? { ...u, applicationStatus: 'Approved' } : u
    );
    localStorage.setItem('guc_users', JSON.stringify(updatedUsers));
    setEmployersList(updatedUsers.filter(u => u.role === 'Employer'));
    setSelectedEmployer({ ...selectedEmployer, applicationStatus: 'Approved' });
    setIsApproveSuccessOpen(true);
  };

  const openRejectConfirm = () => setIsRejectConfirmOpen(true);

  const executeRejectEmployer = () => {
    const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const updatedUsers = existingUsers.filter(u => u.email !== selectedEmployer.email);
    localStorage.setItem('guc_users', JSON.stringify(updatedUsers));
    setEmployersList(updatedUsers.filter(u => u.role === 'Employer'));
    setSelectedEmployer(null);
    setIsRejectConfirmOpen(false); 
  };

  // --- NEW LOGIC: DOWNLOAD DOCUMENT ---
  const handleDownloadDocument = (fileName) => {
    // We create a dummy text file on the fly to simulate a real download
    const companyName = selectedEmployer?.employerData?.companyName || selectedEmployer?.email;
    const fileContent = `This is a simulated document download for the prototype milestone.\n\nDocument Name: ${fileName}\nCompany Profile: ${companyName}\nStatus: ${selectedEmployer?.applicationStatus || 'Pending'}`;
    
    // Create a Blob (a file-like object of immutable, raw data)
    const blob = new Blob([fileContent], { type: 'text/plain' });
    
    // Create an invisible hyperlink, attach the file, click it, and destroy it
    const downloadLink = document.createElement("a");
    downloadLink.href = URL.createObjectURL(blob);
    downloadLink.download = `${fileName}_simulated.txt`; // Appending .txt so it opens easily
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  const closeModal = () => {
    setIsCreateAdminOpen(false);
    setIsViewEmployersOpen(false);
    setSelectedEmployer(null);
    setError('');
    setSuccess('');
    setNewAdminEmail('');
    setNewAdminPassword('');
  };
  const handleToggleActive = (targetEmail) => {
    const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    
    const updatedUsers = allUsers.map(u => {
        if (u.email === targetEmail) {
            return { ...u, isActive: u.isActive === false ? true : false };
        }
        return u;
    });
    
    localStorage.setItem('guc_users', JSON.stringify(updatedUsers));
    setUsersList(updatedUsers);
};

const openUsersList = () => {
    const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    setUsersList(allUsers);
    setIsViewUsersOpen(true);
};

  const displayEmail = user?.email || 'admin@guc.edu.eg';

  return (
    <div style={{ padding: '40px 20px', display: 'flex', justifyContent: 'center', fontFamily: "'Space Grotesk', sans-serif" }}>
      <div style={{ backgroundColor: '#ffffff', borderRadius: '24px', padding: '40px', width: '100%', maxWidth: '600px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)', border: '1px solid #eaeaea', borderTop: `6px solid ${accentColor}`, textAlign: 'left', boxSizing: 'border-box' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '30px', borderBottom: '1px solid #eaeaea', paddingBottom: '20px' }}>
          <div style={{ width: '70px', height: '70px', borderRadius: '50%', backgroundColor: 'rgba(99, 102, 241, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: accentColor }}>
            <svg width="35" height="35" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          </div>
          <div>
            <h2 style={{ margin: '0 0 5px 0', color: '#111' }}>Admin Dashboard</h2>
            <p style={{ margin: '0', color: '#666', fontSize: '0.9em' }}>{displayEmail}</p>
          </div>
        </div>

        {/* Action Cards */}
        <h4 style={{ margin: '0 0 16px 0', color: '#333', fontSize: '0.95em', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Quick Actions</h4>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div onClick={() => setIsCreateAdminOpen(true)} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', borderRadius: '12px', border: '1px solid #eaeaea', backgroundColor: '#f9fafb', cursor: 'pointer', transition: '0.2s' }}
            onMouseEnter={e => e.currentTarget.style.borderColor = accentColor}
            onMouseLeave={e => e.currentTarget.style.borderColor = '#eaeaea'}
          >
            <div style={{ width: '42px', height: '42px', borderRadius: '10px', backgroundColor: 'rgba(99, 102, 241, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: accentColor, flexShrink: 0 }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="8.5" cy="7" r="4"></circle>
                <line x1="20" y1="8" x2="20" y2="14"></line>
                <line x1="23" y1="11" x2="17" y2="11"></line>
              </svg>
            </div>
            <div>
              <p style={{ margin: '0 0 3px 0', fontWeight: 'bold', color: '#111', fontSize: '0.95em' }}>Create Admin Account</p>
              <p style={{ margin: '0', color: '#666', fontSize: '0.82em' }}>Add a new administrator to the platform</p>
            </div>
          </div>

          <div onClick={openEmployersList} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', borderRadius: '12px', border: '1px solid #eaeaea', backgroundColor: '#f9fafb', cursor: 'pointer', transition: '0.2s' }}
            onMouseEnter={e => e.currentTarget.style.borderColor = accentColor}
            onMouseLeave={e => e.currentTarget.style.borderColor = '#eaeaea'}
          >
            <div style={{ width: '42px', height: '42px', borderRadius: '10px', backgroundColor: 'rgba(99, 102, 241, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: accentColor, flexShrink: 0 }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
            </div>
            <div>
              <p style={{ margin: '0 0 3px 0', fontWeight: 'bold', color: '#111', fontSize: '0.95em' }}>View Applying Employers</p>
              <p style={{ margin: '0', color: '#666', fontSize: '0.82em' }}>Review and approve employer applications</p>
            </div>
          </div>
          <div onClick={openUsersList} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', borderRadius: '12px', border: '1px solid #eaeaea', backgroundColor: '#f9fafb', cursor: 'pointer', transition: '0.2s' }}
            onMouseEnter={e => e.currentTarget.style.borderColor = accentColor}
            onMouseLeave={e => e.currentTarget.style.borderColor = '#eaeaea'}
>
            <div style={{ width: '42px', height: '42px', borderRadius: '10px', backgroundColor: 'rgba(99, 102, 241, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: accentColor, flexShrink: 0 }}>
              {/* person list icon */}
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
               <line x1="8" y1="6" x2="21" y2="6"></line>
               <line x1="8" y1="12" x2="21" y2="12"></line>
               <line x1="8" y1="18" x2="21" y2="18"></line>
               <line x1="3" y1="6" x2="3.01" y2="6"></line>
               <line x1="3" y1="12" x2="3.01" y2="12"></line>
               <line x1="3" y1="18" x2="3.01" y2="18"></line>
             </svg>
           </div>
           <div>
             <p style={{ margin: '0 0 3px 0', fontWeight: 'bold', color: '#111', fontSize: '0.95em' }}>View All Users</p>
             <p style={{ margin: '0', color: '#666', fontSize: '0.82em' }}>See all registered members and their roles</p>
           </div>
         </div>
        <div onClick={() => { const reqs = JSON.parse(localStorage.getItem('guc_course_requests')) || []; setCourseRequests(reqs); setIsViewCourseRequestsOpen(true); setPendingRequestsCount(0); const maxId = reqs.length > 0 ? Math.max(...reqs.map(r => r.id)) : 0; localStorage.setItem('guc_course_requests_last_seen', maxId.toString()); }} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', borderRadius: '12px', border: '1px solid #eaeaea', backgroundColor: '#f9fafb', cursor: 'pointer', transition: '0.2s' }}
            onMouseEnter={e => e.currentTarget.style.borderColor = accentColor}
            onMouseLeave={e => e.currentTarget.style.borderColor = '#eaeaea'}
          >
            <div style={{ width: '42px', height: '42px', borderRadius: '10px', backgroundColor: 'rgba(99, 102, 241, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: accentColor, flexShrink: 0 }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                <polyline points="15 3 21 3 21 9"></polyline>
                <line x1="10" y1="14" x2="21" y2="3"></line>
              </svg>
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <p style={{ margin: '0 0 3px 0', fontWeight: 'bold', color: '#111', fontSize: '0.95em' }}>Course Link Requests</p>
                {pendingRequestsCount > 0 && (
                  <span style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '12px', padding: '2px 8px', fontSize: '0.75em', fontWeight: 'bold' }}>
                    {pendingRequestsCount}
                  </span>
                )}
              </div>
              <p style={{ margin: '0', color: '#666', fontSize: '0.82em' }}>Review instructor course link/unlink requests</p>
            </div>
          </div>
         <div onClick={() => setCurrentView('courses')} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', borderRadius: '12px', border: '1px solid #eaeaea', backgroundColor: '#f9fafb', cursor: 'pointer', transition: '0.2s' }}
    onMouseEnter={e => e.currentTarget.style.borderColor = accentColor}
    onMouseLeave={e => e.currentTarget.style.borderColor = '#eaeaea'}
>
    <div style={{ width: '42px', height: '42px', borderRadius: '10px', backgroundColor: 'rgba(99, 102, 241, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: accentColor, flexShrink: 0 }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
        </svg>
    </div>
    <div>
        <p style={{ margin: '0 0 3px 0', fontWeight: 'bold', color: '#111', fontSize: '0.95em' }}>Manage Courses</p>
        <p style={{ margin: '0', color: '#666', fontSize: '0.82em' }}>Create, view, edit and delete courses</p>
    </div>
</div>
        </div>

        

        <div style={{ marginTop: '40px', paddingTop: '20px', borderTop: '1px solid #eaeaea' }}>
          <button onClick={onLogout} style={{ width: '100%', padding: '12px', backgroundColor: 'transparent', color: '#dc3545', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '1em', fontFamily: "'Space Grotesk', sans-serif" }}>
            Log Out
          </button>
        </div>
      </div>

      {/* Create Admin Modal */}
      {isCreateAdminOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: '#ffffff', padding: '30px', borderRadius: '16px', width: '90%', maxWidth: '420px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', boxSizing: 'border-box' }}>
            <h3 style={{ marginTop: 0, marginBottom: '20px', color: '#111' }}>Create New Admin Account</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>Email</label>
                <input type="email" placeholder="newadmin@guc.edu.eg" value={newAdminEmail} onChange={(e) => setNewAdminEmail(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box' }} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>Password</label>
                <div style={{ position: 'relative' }}>
                  <input type={showPassword ? 'text' : 'password'} placeholder="Password" value={newAdminPassword} onChange={(e) => setNewAdminPassword(e.target.value)} style={{ width: '100%', padding: '12px', paddingRight: '48px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box' }} />
                  <span onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', cursor: 'pointer', color: '#666' }}>
                    {showPassword ? (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"></path><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
                    ) : (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                    )}
                  </span>
                </div>
              </div>
              {error && <p style={{ color: '#dc3545', margin: '0', fontWeight: 'bold', fontSize: '0.85em' }}>{error}</p>}
              {success && <p style={{ color: '#28a745', margin: '0', fontWeight: 'bold', fontSize: '0.85em' }}>{success}</p>}
              <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                <button onClick={closeModal} style={{ flex: 1, padding: '12px', backgroundColor: '#ffffff', color: '#333', border: '1px solid #ddd', borderRadius: '8px', cursor: 'pointer', fontWeight: '500', fontFamily: "'Space Grotesk', sans-serif" }}>Cancel</button>
                <button onClick={handleCreateAdmin} style={{ flex: 1, padding: '12px', backgroundColor: accentColor, color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>Create</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View Employers Modal */}
      {isViewEmployersOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: '#ffffff', padding: '30px', borderRadius: '16px', width: '90%', maxWidth: '500px', maxHeight: '80vh', overflowY: 'auto', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', boxSizing: 'border-box' }}>
            
            {!selectedEmployer ? (
              /* --- 1. THE LIST VIEW --- */
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h3 style={{ margin: 0, color: '#111' }}>Applying Employers</h3>
                  <span style={{ backgroundColor: 'rgba(99, 102, 241, 0.1)', color: accentColor, padding: '4px 10px', borderRadius: '12px', fontSize: '0.8em', fontWeight: 'bold' }}>
                    Total: {employersList.length} accounts
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {employersList.length === 0 ? (
                    <p style={{ textAlign: 'center', color: '#666', fontStyle: 'italic', margin: '20px 0' }}>No employers have registered yet.</p>
                  ) : (
                    employersList.map((emp, index) => {
                      const companyName = emp.employerData?.companyName || emp.companyName || emp.name || 'Company Name Not Set';
                      const isApproved = emp.applicationStatus === 'Approved';
                      
                      return (
                        <div key={index} style={{ padding: '15px', borderRadius: '8px', border: '1px solid #eaeaea', backgroundColor: '#f9fafb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                            <span style={{ fontWeight: 'bold', color: '#111', fontSize: '1.05em' }}>
                              {companyName}
                              {isApproved ? (
                                <span style={{ marginLeft: '10px', fontSize: '0.7em', backgroundColor: '#d1fae5', color: '#059669', padding: '3px 8px', borderRadius: '12px', verticalAlign: 'middle' }}>Approved</span>
                              ) : (
                                <span style={{ marginLeft: '10px', fontSize: '0.7em', backgroundColor: '#fef3c7', color: '#d97706', padding: '3px 8px', borderRadius: '12px', verticalAlign: 'middle' }}>Pending</span>
                              )}
                            </span>
                            <span style={{ color: '#666', fontSize: '0.9em' }}>{emp.email}</span>
                          </div>
                          
                          <button 
                            onClick={() => setSelectedEmployer(emp)} 
                            style={{ padding: '8px 14px', backgroundColor: 'transparent', color: accentColor, border: `1px solid ${accentColor}`, borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85em', transition: '0.2s' }}
                          >
                            Review
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>

                <button onClick={closeModal} style={{ width: '100%', marginTop: '20px', padding: '12px', backgroundColor: '#ffffff', color: '#333', border: '1px solid #ddd', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>
                  Close
                </button>
              </>
            ) : (
              /* --- 2. THE DETAILED VIEW --- */
              <>
                <button 
                  onClick={() => setSelectedEmployer(null)} 
                  style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', padding: '0 0 15px 0', fontSize: '0.9em', fontWeight: 'bold' }}
                >
                  ← Back to List
                </button>
                
                <div style={{ paddingBottom: '20px', borderBottom: '1px solid #eaeaea', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h2 style={{ margin: '0 0 5px 0', color: '#111' }}>
                      {selectedEmployer.employerData?.companyName || selectedEmployer.companyName || selectedEmployer.name || 'Company Name Not Set'}
                    </h2>
                    <p style={{ margin: '0', color: '#666', fontSize: '0.95em' }}>{selectedEmployer.email}</p>
                  </div>
                  {selectedEmployer.applicationStatus === 'Approved' && (
                    <span style={{ fontSize: '0.8em', backgroundColor: '#d1fae5', color: '#059669', padding: '4px 10px', borderRadius: '12px', fontWeight: 'bold' }}>✓ Approved</span>
                  )}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  
                  <div>
                    <span style={{ display: 'block', color: '#333', fontWeight: 'bold', marginBottom: '5px', fontSize: '0.9em', textTransform: 'uppercase' }}>Company Biography</span>
                    <p style={{ margin: 0, color: selectedEmployer.employerData?.biography ? '#555' : '#999', lineHeight: '1.5', fontSize: '0.95em' }}>
                      {selectedEmployer.employerData?.biography || 'No biography provided.'}
                    </p>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px dashed #eaeaea' }}>
                    <span style={{ color: '#333', fontWeight: 'bold', fontSize: '0.9em' }}>Contact Info</span>
                    <span style={{ color: selectedEmployer.employerData?.contactInfo ? '#555' : '#999', fontSize: '0.9em' }}>
                      {selectedEmployer.employerData?.contactInfo || 'Not specified'}
                    </span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px dashed #eaeaea' }}>
                    <span style={{ color: '#333', fontWeight: 'bold', fontSize: '0.9em' }}>Address</span>
                    <span style={{ color: selectedEmployer.employerData?.address ? '#555' : '#999', fontSize: '0.9em' }}>
                      {selectedEmployer.employerData?.address || 'Not specified'}
                    </span>
                  </div>

                  <div style={{ marginTop: '10px', padding: '15px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <span style={{ display: 'block', color: '#333', fontWeight: 'bold', marginBottom: '10px', fontSize: '0.9em', textTransform: 'uppercase' }}>Uploaded Documents</span>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      
                      {/* Commercial Register Row */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: '10px', borderRadius: '6px', border: '1px solid #ddd' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px', color: selectedEmployer.employerData?.commercialRegister ? '#111' : '#999', fontSize: '0.9em', fontWeight: '500' }}>
                          📄 {selectedEmployer.employerData?.commercialRegister || 'Missing Commercial Register'}
                        </span>
                        {selectedEmployer.employerData?.commercialRegister && (
                          <div style={{ display: 'flex', gap: '10px' }}>
                            <button onClick={() => setViewingDocument(selectedEmployer.employerData.commercialRegister)} style={{ background: 'none', border: 'none', color: accentColor, cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85em' }}>View</button>
                            <button onClick={() => handleDownloadDocument(selectedEmployer.employerData.commercialRegister)} style={{ background: 'none', border: 'none', color: '#10B981', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85em' }}>Download</button>
                          </div>
                        )}
                      </div>
                      
                      {/* Tax ID Row */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: '10px', borderRadius: '6px', border: '1px solid #ddd' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px', color: selectedEmployer.employerData?.taxId ? '#111' : '#999', fontSize: '0.9em', fontWeight: '500' }}>
                          📄 {selectedEmployer.employerData?.taxId || 'Missing Tax ID'}
                        </span>
                        {selectedEmployer.employerData?.taxId && (
                          <div style={{ display: 'flex', gap: '10px' }}>
                            <button onClick={() => setViewingDocument(selectedEmployer.employerData.taxId)} style={{ background: 'none', border: 'none', color: accentColor, cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85em' }}>View</button>
                            <button onClick={() => handleDownloadDocument(selectedEmployer.employerData.taxId)} style={{ background: 'none', border: 'none', color: '#10B981', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85em' }}>Download</button>
                          </div>
                        )}
                      </div>

                    </div>
                  </div>

                  {selectedEmployer.applicationStatus !== 'Approved' && (
                    <div style={{ display: 'flex', gap: '10px', marginTop: '10px', paddingTop: '20px', borderTop: '1px solid #eaeaea' }}>
                      <button onClick={openRejectConfirm} style={{ flex: 1, padding: '12px', backgroundColor: '#ffffff', color: '#dc3545', border: '1px solid #dc3545', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>Reject Application</button>
                      <button onClick={handleApproveEmployer} style={{ flex: 1, padding: '12px', backgroundColor: '#10B981', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>Approve Employer</button>
                    </div>
                  )}

                </div>
              </>
            )}

          </div>
        </div>
      )}


      {/* --- MODAL: APPROVE SUCCESS --- */}
      {isApproveSuccessOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
          <div style={{ backgroundColor: '#ffffff', padding: '30px', borderRadius: '16px', width: '90%', maxWidth: '400px', color: '#111', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', textAlign: 'center' }}>
            <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10B981', margin: '0 auto 20px' }}>
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </div>
            <h3 style={{ marginTop: 0, marginBottom: '10px', color: '#111' }}>Success!</h3>
            <p style={{ color: '#666', marginBottom: '25px', fontSize: '0.95em', lineHeight: '1.5' }}>
              Employer application successfully approved.
            </p>
            <button onClick={() => setIsApproveSuccessOpen(false)} style={{ width: '100%', padding: '12px', border: 'none', backgroundColor: '#10B981', color: 'white', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>
              OK
            </button>
          </div>
        </div>
      )}

      {/* --- MODAL: REJECT CONFIRMATION --- */}
      {isRejectConfirmOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
          <div style={{ backgroundColor: '#ffffff', padding: '30px', borderRadius: '16px', width: '90%', maxWidth: '400px', color: '#111', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', textAlign: 'center' }}>
            <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: 'rgba(220, 53, 69, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#dc3545', margin: '0 auto 20px' }}>
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 6h18"></path>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                <line x1="10" y1="11" x2="10" y2="17"></line>
                <line x1="14" y1="11" x2="14" y2="17"></line>
              </svg>
            </div>
            <h3 style={{ marginTop: 0, marginBottom: '10px', color: '#111' }}>Reject Application?</h3>
            <p style={{ color: '#666', marginBottom: '25px', fontSize: '0.95em', lineHeight: '1.5' }}>
              Are you sure you want to reject and delete this employer's application? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setIsRejectConfirmOpen(false)} style={{ flex: 1, padding: '12px', border: '1px solid #ddd', backgroundColor: '#ffffff', color: '#333', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>Cancel</button>
              <button onClick={executeRejectEmployer} style={{ flex: 1, padding: '12px', border: 'none', backgroundColor: '#dc3545', color: 'white', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>Reject</button>
            </div>
          </div>
        </div>
      )}

      {/* --- NEW MODAL: DOCUMENT VIEWER --- */}
      {viewingDocument && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1200 }}>
          <div style={{ backgroundColor: '#ffffff', padding: '25px', borderRadius: '12px', width: '90%', maxWidth: '800px', height: '75vh', display: 'flex', flexDirection: 'column', boxSizing: 'border-box' }}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eaeaea', paddingBottom: '15px', marginBottom: '20px' }}>
              <div>
                <h3 style={{ margin: '0 0 5px 0', color: '#111' }}>Document Viewer</h3>
                <p style={{ margin: 0, color: '#666', fontSize: '0.9em', fontFamily: 'monospace' }}>{viewingDocument}</p>
              </div>
              <button onClick={() => setViewingDocument(null)} style={{ background: 'none', border: 'none', fontSize: '2em', cursor: 'pointer', color: '#999', lineHeight: '1' }}>&times;</button>
            </div>

            <div style={{ flex: 1, backgroundColor: '#f8fafc', borderRadius: '8px', border: '2px dashed #cbd5e1', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '20px' }}>
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '20px' }}>
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
                <polyline points="10 9 9 9 8 9"></polyline>
              </svg>
              <h4 style={{ margin: '0 0 10px 0', color: '#334155', fontSize: '1.2em' }}>Previewing: {viewingDocument}</h4>
              <p style={{ margin: 0, color: '#64748b', fontSize: '0.95em', maxWidth: '450px', lineHeight: '1.5' }}>
                Because this is a prototype utilizing local browser storage, raw PDF/Image data is not saved to a server. In a full production environment, the actual file contents would be rendered within this frame.
              </p>
              
              <button onClick={() => handleDownloadDocument(viewingDocument)} style={{ marginTop: '25px', padding: '10px 20px', backgroundColor: accentColor, color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px', fontFamily: "'Space Grotesk', sans-serif" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                Download Test File Instead
              </button>
            </div>

          </div>
        </div>
      )}
      {isViewUsersOpen && (
  <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
    <div style={{ backgroundColor: '#ffffff', padding: '30px', borderRadius: '16px', width: '90%', maxWidth: '600px', maxHeight: '80vh', overflowY: 'auto', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', boxSizing: 'border-box' }}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ margin: 0, color: '#111' }}>All Registered Users</h3>
        <span style={{ backgroundColor: 'rgba(99, 102, 241, 0.1)', color: accentColor, padding: '4px 10px', borderRadius: '12px', fontSize: '0.8em', fontWeight: 'bold' }}>
          Total: {usersList.length}
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {usersList.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#666', fontStyle: 'italic' }}>No users registered yet.</p>
        ) : (
          usersList.map((u, index) => {
    const isActive = u.isActive !== false;
    return (
        <div key={index} style={{ padding: '15px', borderRadius: '8px', border: '1px solid #eaeaea', backgroundColor: '#f9fafb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            
            {/* Left side - user info */}
            <div>
                <p style={{ margin: '0 0 4px 0', fontWeight: 'bold', color: '#111' , textAlign: 'left'}}>
                    {u.firstName && u.lastName ? `${u.firstName} ${u.lastName}` : u.companyName || 'N/A'}
                </p>
                <p style={{ margin: '0', color: '#666', fontSize: '0.85em', textAlign: 'left' }}>{u.email}</p>
            </div>

            {/* Right side - role badge + toggle button */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                
                {/* Role badge */}
                <span style={{ fontSize: '0.8em', padding: '4px 10px', borderRadius: '12px', fontWeight: 'bold',
                    backgroundColor: u.role === 'Administrator' ? 'rgba(99,102,241,0.1)' : u.role === 'Employer' ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
                    color: u.role === 'Administrator' ? accentColor : u.role === 'Employer' ? '#10B981' : '#d97706'
                }}>
                    {u.role}
                </span>

                {/* Active/Inactive badge */}
                <span style={{ fontSize: '0.8em', padding: '4px 10px', borderRadius: '12px', fontWeight: 'bold',
                    backgroundColor: isActive ? 'rgba(16,185,129,0.1)' : 'rgba(220,53,69,0.1)',
                    color: isActive ? '#10B981' : '#dc3545'
                }}>
                    {isActive ? 'Active' : 'Inactive'}
                </span>

                {/* Toggle button */}
                <button 
                    onClick={() => handleToggleActive(u.email)}
                    style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.8em', fontFamily: "'Space Grotesk', sans-serif",
                        backgroundColor: isActive ? '#dc3545' : '#10B981',
                        color: 'white'
                    }}>
                    {isActive ? 'Deactivate' : 'Activate'}
                </button>

            </div>
        </div>
    );
}))
        }
      </div>

      <button onClick={() => setIsViewUsersOpen(false)} style={{ width: '100%', marginTop: '20px', padding: '12px', backgroundColor: '#ffffff', color: '#333', border: '1px solid #ddd', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>
        Close
      </button>
    </div>
  </div>
)}
{isViewCourseRequestsOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: '#ffffff', padding: '30px', borderRadius: '16px', width: '90%', maxWidth: '550px', maxHeight: '80vh', overflowY: 'auto', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', boxSizing: 'border-box' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, color: '#111' }}>Course Link Requests</h3>
              <span style={{ backgroundColor: 'rgba(99, 102, 241, 0.1)', color: accentColor, padding: '4px 10px', borderRadius: '12px', fontSize: '0.8em', fontWeight: 'bold' }}>
                {courseRequests.filter(r => r.status === 'pending').length} pending
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {courseRequests.length === 0 ? (
                <p style={{ textAlign: 'center', color: '#666', fontStyle: 'italic', margin: '20px 0' }}>No requests yet.</p>
              ) : (
                courseRequests.map((req) => (
                  <div key={req.id} style={{ padding: '15px', borderRadius: '8px', border: '1px solid #eaeaea', backgroundColor: '#f9fafb' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <div>
                        <p style={{ margin: '0 0 4px 0', fontWeight: 'bold', color: '#111' }}>{req.instructorName}</p>
                        <p style={{ margin: '0', color: '#666', fontSize: '0.85em' }}>{req.instructorEmail}</p>
                      </div>
                      <span style={{ fontSize: '0.8em', padding: '3px 10px', borderRadius: '12px', fontWeight: 'bold',
                        backgroundColor: req.status === 'pending' ? 'rgba(245,158,11,0.1)' : req.status === 'approved' ? 'rgba(16,185,129,0.1)' : 'rgba(220,53,69,0.1)',
                        color: req.status === 'pending' ? '#d97706' : req.status === 'approved' ? '#10B981' : '#dc3545'
                      }}>
                        {req.status.charAt(0).toUpperCase() + req.status.slice(1)}
                      </span>
                    </div>
                    <p style={{ margin: '0 0 10px 0', fontSize: '0.9em', color: '#333' }}>
                      Wants to <strong>{req.type}</strong> course: <strong>{req.course}</strong>
                    </p>
                    {req.status === 'pending' && (
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button onClick={() => {
                          const allReqs = JSON.parse(localStorage.getItem('guc_course_requests')) || [];
                          const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
                          const updatedReqs = allReqs.map(r => r.id === req.id ? { ...r, status: 'approved' } : r);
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
                          setCourseRequests(updatedReqs);
                        }} style={{ flex: 1, padding: '8px', backgroundColor: '#10B981', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85em', fontFamily: "'Space Grotesk', sans-serif" }}>
                          Accept
                        </button>
                        <button onClick={() => {
                          const allReqs = JSON.parse(localStorage.getItem('guc_course_requests')) || [];
                          const updatedReqs = allReqs.map(r => r.id === req.id ? { ...r, status: 'rejected' } : r);
                          localStorage.setItem('guc_course_requests', JSON.stringify(updatedReqs));
                          setCourseRequests(updatedReqs);
                        }} style={{ flex: 1, padding: '8px', backgroundColor: '#ffffff', color: '#dc3545', border: '1px solid #dc3545', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85em', fontFamily: "'Space Grotesk', sans-serif" }}>
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            <button onClick={() => setIsViewCourseRequestsOpen(false)} style={{ width: '100%', marginTop: '20px', padding: '12px', backgroundColor: '#ffffff', color: '#333', border: '1px solid #ddd', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>
              Close
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default AdminProfile;