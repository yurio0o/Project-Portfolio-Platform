/**
 * Seeds localStorage with test users, a course, and sample projects
 * so Phase 5 and Phase 6 features can be tested immediately.
 *
 * Run by clicking "Load Test Data" on the Home page.
 * Safe to run multiple times — existing seed users are replaced.
 */
export function seedTestData() {
    // ── Course ───────────────────────────────────────────────────────
    const courses = JSON.parse(localStorage.getItem('guc_courses')) || [];
    const csen603 = { id: 9001, name: 'Software Engineering', code: 'CSEN 603' };
    const hasCourse = courses.some(c => c.id === 9001);
    if (!hasCourse) {
        courses.push(csen603);
        localStorage.setItem('guc_courses', JSON.stringify(courses));
    }

    // ── Seed users ────────────────────────────────────────────────────
    const SEED_EMAILS = [
        'omar@student.guc.edu.eg',
        'maya@student.guc.edu.eg',
        'dr.ahmed@guc.edu.eg',
    ];

    const seedUsers = [
        // ── Student 1 — project CREATOR ──────────────────────────────
        {
            email: 'omar@student.guc.edu.eg',
            password: 'Test1234',
            role: 'Student',
            firstName: 'Omar',
            lastName: 'Tarek',
            applicationStatus: 'Approved',
            profileData: {
                studentId: '61-1001',
                faculty: 'MET',
                major: 'Computer Science',
                skills: 'React, Python, SQL',
                linkedin: 'linkedin.com/in/omar-tarek',
                status: 'Active',
            },
            projects: [
                // Regular course project
                {
                    id: 9101,
                    title: 'AI Portfolio Tracker',
                    course: 'CSEN 603: Software Engineering',
                    githubLink: 'https://github.com/omar/ai-portfolio',
                    reportLink: '',
                    programmingLanguages: 'React, Python, FastAPI',
                    demoVideoLink: 'https://youtube.com/watch?v=demo1',
                    visibility: 'public',
                    showOnPortfolio: true,
                    createdAt: '01/05/2026',
                    thesisDrafts: [],
                    collaborators: [],
                    invitations: [],
                    tasks: [
                        { id: 9201, title: 'Design database schema', description: 'ERD for all project entities', assignedTo: '', status: 'Completed',  deadline: '2026-04-15', order: 1, instructorComment: '' },
                        { id: 9202, title: 'Build REST API',         description: 'CRUD endpoints for projects', assignedTo: '', status: 'Pending',    deadline: '2026-05-10', order: 2, instructorComment: '' },
                        { id: 9203, title: 'Frontend dashboard',     description: 'React dashboard with charts', assignedTo: '', status: 'Postponed', deadline: '2026-05-20', order: 3, instructorComment: '' },
                    ],
                },
                // Bachelor Project
                {
                    id: 9102,
                    title: 'Smart Campus Navigation System',
                    course: 'Bachelor Project',
                    githubLink: 'https://github.com/omar/smart-campus',
                    reportLink: '',
                    programmingLanguages: 'Flutter, Firebase, Python',
                    demoVideoLink: 'https://youtube.com/watch?v=demo2',
                    visibility: 'public',
                    showOnPortfolio: true,
                    createdAt: '15/04/2026',
                    thesisDrafts: [
                        { id: 9301, name: 'thesis_draft_v1.pdf', data: null, isFinal: false, isVisible: true },
                        { id: 9302, name: 'thesis_draft_v2.pdf', data: null, isFinal: true,  isVisible: true },
                    ],
                    collaborators: [],
                    invitations: [],
                    tasks: [
                        { id: 9204, title: 'Literature review',   description: 'Survey of indoor navigation systems', assignedTo: '', status: 'Completed', deadline: '2026-03-01', order: 1, instructorComment: '' },
                        { id: 9205, title: 'Prototype mobile app', description: 'Flutter app with basic map view',   assignedTo: '', status: 'Pending',   deadline: '2026-05-15', order: 2, instructorComment: '' },
                    ],
                },
            ],
        },

        // ── Student 2 — future COLLABORATOR ──────────────────────────
        {
            email: 'maya@student.guc.edu.eg',
            password: 'Test1234',
            role: 'Student',
            firstName: 'Maya',
            lastName: 'Elnaggar',
            applicationStatus: 'Approved',
            profileData: {
                studentId: '61-1002',
                faculty: 'MET',
                major: 'Computer Science',
                skills: 'Java, React, Testing',
                linkedin: '',
                status: 'Active',
            },
            projects: [],
        },

        // ── Course Instructor ─────────────────────────────────────────
        {
            email: 'dr.ahmed@guc.edu.eg',
            password: 'Test1234',
            role: 'Course Instructor',
            firstName: 'Ahmed',
            lastName: 'Hassan',
            applicationStatus: 'Approved',
            profileData: {
                education: 'Ph.D. in Computer Science, TU Munich',
                biography: 'Researcher in AI and software engineering methodologies.',
                researchInterests: 'Machine Learning, Software Architecture',
                linkedCourses: ['Bachelor Project', 'CSEN 603: Software Engineering'],
            },
        },
    ];

    // Replace only the seed users; preserve any other accounts already in storage
    const existing = JSON.parse(localStorage.getItem('guc_users')) || [];
    const filtered = existing.filter(u => !SEED_EMAILS.includes(u.email));
    localStorage.setItem('guc_users', JSON.stringify([...filtered, ...seedUsers]));
}
