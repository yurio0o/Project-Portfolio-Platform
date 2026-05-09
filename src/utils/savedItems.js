// Save/remove a project
export const toggleSaveProject = (userEmail, project) => {
    const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const me = allUsers.find(u => u.email === userEmail);
    const saved = me?.savedProjects || [];
    const exists = saved.some(p => p.projectId === project.id && p.ownerEmail === project.authorEmail);
    const updated = allUsers.map(u => {
        if (u.email !== userEmail) return u;
        const newSaved = exists
            ? saved.filter(p => !(p.projectId === project.id && p.ownerEmail === project.authorEmail))
            : [...saved, { projectId: project.id, ownerEmail: project.authorEmail, title: project.title, author: project.author, course: project.course }];
        return { ...u, savedProjects: newSaved };
    });
    localStorage.setItem('guc_users', JSON.stringify(updated));
    return !exists;
};

// Save/remove a portfolio
export const toggleSavePortfolio = (userEmail, ownerEmail, ownerName) => {
    const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const me = allUsers.find(u => u.email === userEmail);
    const saved = me?.savedPortfolios || [];
    const exists = saved.some(p => p.ownerEmail === ownerEmail);
    const updated = allUsers.map(u => {
        if (u.email !== userEmail) return u;
        const newSaved = exists
            ? saved.filter(p => p.ownerEmail !== ownerEmail)
            : [...saved, { ownerEmail, name: ownerName }];
        return { ...u, savedPortfolios: newSaved };
    });
    localStorage.setItem('guc_users', JSON.stringify(updated));
    return !exists;
};

// Check if project is saved
export const isProjectSaved = (userEmail, projectId, ownerEmail) => {
    const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const me = allUsers.find(u => u.email === userEmail);
    return (me?.savedProjects || []).some(p => p.projectId === projectId && p.ownerEmail === ownerEmail);
};

// Check if portfolio is saved
export const isPortfolioSaved = (userEmail, ownerEmail) => {
    const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const me = allUsers.find(u => u.email === userEmail);
    return (me?.savedPortfolios || []).some(p => p.ownerEmail === ownerEmail);
};