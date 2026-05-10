import React, { useState, useEffect } from 'react';

function UserList({ user, onBack, lightMode = false }) {
    const D = lightMode ? {
        black: '#F7F4ED', black2: '#FFFFFF', black3: '#EFF0E8',
        border: '#DEDAD0', gold: '#A67C1E',
        white: '#1A1714', muted: '#6E6659',
        green: '#1A6B3C', red: '#B91C1C',
        fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
        radius: '14px', radiusLg: '20px',
    } : {
        black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
        border: '#303030', gold: '#C9A84C',
        white: '#F9F6EE', muted: '#888070',
        green: '#4CAF76', red: '#D94F4F',
        fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
        radius: '14px', radiusLg: '20px',
    };

    const [usersList, setUsersList] = useState([]);
    const [activeFilter, setActiveFilter] = useState(null); // null = show all buttons; role string = one button selected

    useEffect(() => {
        const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        setUsersList(allUsers);
    }, []);

    const FILTERS = [
        { label: 'Students',    role: 'Student'           },
        { label: 'Instructors', role: 'Course Instructor'  },
        { label: 'Employers',   role: 'Employer'           },
        { label: 'Admins',      role: 'Administrator'      },
    ];

    const filteredUsers = activeFilter && activeFilter !== 'all'
        ? usersList.filter(u => u.role === activeFilter)
        : usersList;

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

    return (
        <div style={{ padding: '40px 20px', display: 'flex', justifyContent: 'center', fontFamily: D.fontBody, backgroundColor: D.black, minHeight: '100vh' }}>
            <div style={{ width: '100%', maxWidth: '1000px' }}>

                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', color: D.muted, fontFamily: D.fontBody, fontSize: '0.95em', fontWeight: 'bold' }}>
                            ← Back
                        </button>
                        <h2 style={{ margin: 0, color: D.white }}>All Registered Users</h2>
                    </div>
                    <span style={{ backgroundColor: 'rgba(201,168,76,0.1)', color: D.gold, padding: '4px 12px', borderRadius: '12px', fontSize: '0.8em', fontWeight: 700, border: `1px solid rgba(201,168,76,0.2)` }}>
                        {activeFilter && activeFilter !== 'all' ? `${filteredUsers.length} of ${usersList.length}` : `Total: ${usersList.length}`}
                    </span>
                </div>

                {/* Filter bar */}
                <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
                    {FILTERS.map(f => {
                        const isSelected = activeFilter === f.role;

                        // When a filter is active, only show the active button
                        if (activeFilter !== null && !isSelected) return null;

                        return (
                            <button
                                key={f.role}
                                onClick={() => { if (!isSelected) setActiveFilter(f.role); }}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '6px',
                                    padding: '7px 14px', borderRadius: '20px',
                                    border: `1px solid ${isSelected ? D.gold : D.border}`,
                                    backgroundColor: isSelected ? 'rgba(201,168,76,0.12)' : 'transparent',
                                    color: isSelected ? D.gold : D.muted,
                                    fontWeight: isSelected ? 700 : 500,
                                    fontSize: '0.82em', fontFamily: D.fontBody,
                                    cursor: isSelected ? 'default' : 'pointer',
                                    transition: 'all 0.15s',
                                }}
                                onMouseEnter={e => { if (!isSelected) { e.currentTarget.style.borderColor = D.gold; e.currentTarget.style.color = D.gold; } }}
                                onMouseLeave={e => { if (!isSelected) { e.currentTarget.style.borderColor = D.border; e.currentTarget.style.color = D.muted; } }}
                            >
                                {f.label}
                                {isSelected && (
                                    <span
                                        onClick={e => { e.stopPropagation(); setActiveFilter(null); }}
                                        title="Clear filter"
                                        style={{
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            width: '16px', height: '16px', borderRadius: '50%',
                                            backgroundColor: 'rgba(201,168,76,0.2)',
                                            color: D.gold, fontSize: '0.75em', fontWeight: 900,
                                            cursor: 'pointer', lineHeight: 1, flexShrink: 0,
                                            transition: 'background-color 0.15s',
                                        }}
                                        onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(201,168,76,0.4)'}
                                        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'rgba(201,168,76,0.2)'}
                                    >
                                        ×
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* Users List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {filteredUsers.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '60px', color: D.muted, fontStyle: 'italic', backgroundColor: D.black2, borderRadius: D.radiusLg, border: `1px solid ${D.border}` }}>
                            No users found.
                        </div>
                    ) : (
                        filteredUsers.map((u, index) => {
                            const isActive = u.isActive !== false;
                            return (
                                <div key={index} style={{ padding: '20px', borderRadius: D.radiusLg, border: `1px solid ${D.border}`, backgroundColor: D.black2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '15px' }}>
                                    
                                    {/* Left - user info */}
                                    <div>
                                        <p style={{ margin: '0 0 4px 0', fontWeight: 700, color: D.white, textAlign: 'left' }}>
                                            {u.firstName && u.lastName ? `${u.firstName} ${u.lastName}` : u.companyName || 'N/A'}
                                        </p>
                                        <p style={{ margin: '0', color: D.muted, fontSize: '0.85em', textAlign: 'left' }}>{u.email}</p>
                                    </div>

                                    {/* Right - badges + button */}
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
                                        
                                        {/* Role badge */}
                                        <span style={{ fontSize: '0.8em', padding: '4px 10px', borderRadius: '12px', fontWeight: 700,
    backgroundColor: 'rgba(201,168,76,0.1)',
    color: D.gold
}}>
                                            {u.role}
                                        </span>

                                        {/* Active/Inactive badge */}
                                        <span style={{ fontSize: '0.8em', padding: '4px 10px', borderRadius: '12px', fontWeight: 700,
                                            backgroundColor: isActive ? 'rgba(76,175,118,0.1)' : 'rgba(217,79,79,0.1)',
                                            color: isActive ? D.green : D.red
                                        }}>
                                            {isActive ? 'Active' : 'Inactive'}
                                        </span>

                                        {/* Toggle button */}
                                        <button onClick={() => handleToggleActive(u.email)} style={{ padding: '6px 14px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '0.8em', fontFamily: D.fontBody,
                                            backgroundColor: isActive ? D.red : D.green,
                                            color: 'white'
                                        }}>
                                            {isActive ? 'Deactivate' : 'Activate'}
                                        </button>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
}

export default UserList;