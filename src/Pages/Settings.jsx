import React, { useState, useEffect } from 'react';

function Settings({ user }) {
    const D = {
        black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
        border: '#303030', gold: '#C9A84C',
        white: '#F9F6EE', muted: '#888070',
        green: '#4CAF76', red: '#D94F4F',
        fontDisplay: "'Lora', Georgia, serif",
        fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
        radius: '14px', radiusLg: '20px',
    };

    // Notification types per role
    const notifTypesByRole = {
        'Administrator': ['Course Request'],
        'Student': ['Project Flagged', 'Internship', 'Message'],
        'Course Instructor': ['Message'],
        'Employer': ['Message'],
    };

    const myTypes = notifTypesByRole[user?.role] || [];

    // Load preferences from localStorage
    const loadPrefs = () => {
        const stored = JSON.parse(localStorage.getItem('guc_notif_prefs')) || {};
        const myPrefs = stored[user?.email] || {};
        return {
            allEnabled: myPrefs.allEnabled !== false,
            types: myPrefs.types || myTypes.reduce((acc, t) => ({ ...acc, [t]: true }), {})
        };
    };

    const [allEnabled, setAllEnabled] = useState(() => loadPrefs().allEnabled);
    const [typePrefs, setTypePrefs] = useState(() => loadPrefs().types);
    const [saved, setSaved] = useState(false);

    const savePrefs = (newAll, newTypes) => {
        const stored = JSON.parse(localStorage.getItem('guc_notif_prefs')) || {};
        stored[user?.email] = { allEnabled: newAll, types: newTypes };
        localStorage.setItem('guc_notif_prefs', JSON.stringify(stored));
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    const handleToggleAll = () => {
        const newVal = !allEnabled;
        setAllEnabled(newVal);
        savePrefs(newVal, typePrefs);
    };

    const handleToggleType = (type) => {
        const newTypes = { ...typePrefs, [type]: !typePrefs[type] };
        setTypePrefs(newTypes);
        savePrefs(allEnabled, newTypes);
    };

    // Toggle style
    const Toggle = ({ enabled, onToggle }) => (
        <div
            onClick={onToggle}
            style={{
                width: '44px', height: '24px', borderRadius: '12px', cursor: 'pointer',
                backgroundColor: enabled ? D.gold : D.black3,
                border: `1px solid ${enabled ? D.gold : D.border}`,
                position: 'relative', transition: 'all 0.2s', flexShrink: 0
            }}
        >
            <div style={{
                position: 'absolute', top: '3px',
                left: enabled ? '22px' : '3px',
                width: '16px', height: '16px', borderRadius: '50%',
                backgroundColor: 'white', transition: 'left 0.2s'
            }} />
        </div>
    );

    return (
        <div style={{ padding: '60px 20px', maxWidth: '700px', margin: '0 auto', fontFamily: D.fontBody, backgroundColor: D.black, minHeight: '100vh' }}>
            <div style={{ width: '44px', height: '2px', backgroundColor: D.gold, marginBottom: '16px' }} />
            <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '8px', color: D.white, fontFamily: D.fontDisplay, letterSpacing: '-1px' }}>Settings</h1>
            <p style={{ color: D.muted, marginBottom: '40px', fontSize: '0.92rem' }}>Manage your account preferences.</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                {/* Account Information */}
                <div style={{ background: D.black2, padding: '24px', borderRadius: D.radiusLg, border: `1px solid ${D.border}`, borderTop: `3px solid ${D.gold}` }}>
                    <h3 style={{ margin: '0 0 16px 0', color: D.white, fontWeight: 700 }}>Account Information</h3>
                    <div style={{ display: 'grid', gap: '12px' }}>
                        <p style={{ margin: 0, color: D.muted, fontSize: '0.92rem' }}>
                            <strong style={{ color: D.white }}>Email:</strong> {user?.email}
                        </p>
                        <p style={{ margin: 0, color: D.muted, fontSize: '0.92rem' }}>
                            <strong style={{ color: D.white }}>Role:</strong> {user?.role}
                        </p>
                    </div>
                </div>

                {/* Notification Preferences */}
                <div style={{ background: D.black2, padding: '24px', borderRadius: D.radiusLg, border: `1px solid ${D.border}`, borderTop: `3px solid ${D.gold}` }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <div>
                            <h3 style={{ margin: '0 0 4px 0', color: D.white, fontWeight: 700 }}>Notification Preferences</h3>
                            <p style={{ margin: 0, color: D.muted, fontSize: '0.82em' }}>Control which notifications you receive</p>
                        </div>
                        {saved && (
                            <span style={{ color: D.green, fontSize: '0.82em', fontWeight: 700 }}>✓ Saved</span>
                        )}
                    </div>

                    {/* Master toggle - turn off all */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', backgroundColor: D.black3, borderRadius: D.radius, border: `1px solid ${D.border}`, marginBottom: '12px' }}>
                        <div>
                            <p style={{ margin: '0 0 2px 0', color: D.white, fontWeight: 700, fontSize: '0.92em' }}>All Notifications</p>
                            <p style={{ margin: 0, color: D.muted, fontSize: '0.78em' }}>
                                {allEnabled ? 'Notifications are enabled' : 'All notifications are turned off'}
                            </p>
                        </div>
                        <Toggle enabled={allEnabled} onToggle={handleToggleAll} />
                    </div>

                    {/* Individual type toggles */}
                    {allEnabled && myTypes.length > 1 && (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '16px' }}>
        <p style={{ margin: '0 0 8px 0', color: D.muted, fontSize: '0.78em', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Notification Types
        </p>
        {myTypes.map(type => {
                                const typeColors = {
                                    'Course Request': D.gold,
                                    'Project Flagged': D.red,
                                    'Internship': D.green,
                                    'Message': '#6366F1',
                                };
                                return (
                                    <div key={type} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', backgroundColor: D.black3, borderRadius: D.radius, border: `1px solid ${D.border}` }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: typeColors[type] || D.gold, flexShrink: 0 }} />
                                            <p style={{ margin: 0, color: D.white, fontSize: '0.9em', fontWeight: 500 }}>{type}</p>
                                        </div>
                                        <Toggle enabled={typePrefs[type] !== false} onToggle={() => handleToggleType(type)} />
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Settings;