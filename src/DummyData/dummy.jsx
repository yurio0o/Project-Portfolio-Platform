export const MOCK_INVITATIONS = [
  {
    id: 1,
    projectId: 1,
    projectTitle: 'AI Traffic Optimizer',
    fromEmail: 'omar.tarek@student.guc.edu.eg',
    fromName: 'Omar Tarek',
    toEmail: 'maya.elnaggar@student.guc.edu.eg',
    toName: 'Maya Elnaggar',
    role: 'Collaborator',
    status: 'Pending'
  },
  {
    id: 2,
    projectId: 1,
    projectTitle: 'AI Traffic Optimizer',
    fromEmail: 'omar.tarek@student.guc.edu.eg',
    fromName: 'Omar Tarek',
    toEmail: 'dr.ahmed@guc.edu.eg',
    toName: 'Dr. Ahmed Hassan',
    role: 'Course Instructor',
    status: 'Accepted'
  }
];

export const MOCK_TASKS = [
  {
    id: 1,
    projectId: 1,
    title: 'Build the login page',
    description: 'Implement login screen with email validation',
    assignedTo: 'maya.elnaggar@student.guc.edu.eg',
    status: 'Completed',
    deadline: '2026-04-20',
    order: 1,
    instructorComment: ''
  },
  {
    id: 2,
    projectId: 1,
    title: 'Connect to backend API',
    description: 'Integrate REST endpoints for user authentication',
    assignedTo: 'omar.tarek@student.guc.edu.eg',
    status: 'Pending',
    deadline: '2026-05-01',
    order: 2,
    instructorComment: ''
  },
  {
    id: 3,
    projectId: 1,
    title: 'Write project documentation',
    description: 'Document all components and their props',
    assignedTo: 'maya.elnaggar@student.guc.edu.eg',
    status: 'Postponed',
    deadline: '2026-05-05',
    order: 3,
    instructorComment: ''
  }
];

export const MOCK_PROJECTS = [
    {
        id: 1,
        title: 'AI Traffic Optimizer',
        author: 'Youssef Ahmed',
        authorEmail: 'youssef.ahmed@student.guc.edu.eg',
        faculty: 'MET',
        course: 'Bachelor Project',
        description: 'A machine learning model that optimizes traffic light timings based on real-time camera feeds to reduce congestion in New Cairo. The system uses computer vision to detect vehicle density and adjusts signal phases dynamically.',
        programmingLanguages: 'Python, TensorFlow, OpenCV',
        tags: ['Machine Learning', 'Python', 'Computer Vision'],
        createdAt: '2026-01-15',
        visibility: 'public',
        showOnPortfolio: true,
        githubLink: 'https://github.com/example/ai-traffic',
        demoVideoLink: 'https://youtube.com/watch?v=example1',
        instructor: 'Dr. James Smith',
        instructorEmail: 'dr.smith@guc.edu.eg',
        collaborators: [
            { name: 'Layla Hassan', email: 'layla.hassan@student.guc.edu.eg', role: 'Collaborator' },
            { name: 'Dr. James Smith', email: 'dr.smith@guc.edu.eg', role: 'Course Instructor' }
        ],
        ratings: [{ instructorEmail: 'dr.smith@guc.edu.eg', instructorName: 'Dr. James Smith', stars: 4 }],
        isMock: true,
    },
    {
        id: 2,
        title: 'Smart Health Monitor',
        author: 'Maya Elnaggar',
        authorEmail: 'maya.elnaggar@student.guc.edu.eg',
        faculty: 'IET',
        course: 'Bachelor Project',
        description: 'A wearable IoT device that tracks vital signs and alerts emergency services if abnormal heart rates are detected. Integrates GSM and Bluetooth for real-time data transmission to a companion mobile app.',
        programmingLanguages: 'C++, Arduino, Python',
        tags: ['IoT', 'Embedded Systems', 'C++'],
        createdAt: '2026-01-28',
        visibility: 'public',
        showOnPortfolio: true,
        githubLink: 'https://github.com/example/health-monitor',
        demoVideoLink: null,
        instructor: 'Dr. James Smith',
        instructorEmail: 'dr.smith@guc.edu.eg',
        collaborators: [
            { name: 'Dr. James Smith', email: 'dr.smith@guc.edu.eg', role: 'Course Instructor' }
        ],
        ratings: [{ instructorEmail: 'dr.smith@guc.edu.eg', instructorName: 'Dr. James Smith', stars: 5 }],
        isMock: true,
    },
    {
        id: 3,
        title: 'Eco-Friendly Smart City',
        author: 'Omar Tareq',
        authorEmail: 'omar.tareq@student.guc.edu.eg',
        faculty: 'Engineering',
        course: 'CSEN 603: Software Engineering',
        description: 'A simulation dashboard for managing renewable energy grids across a modernized urban environment. Features live analytics, grid load balancing, and solar/wind prediction models.',
        programmingLanguages: 'React, Node.js, D3.js',
        tags: ['React', 'Data Visualization', 'Sustainability'],
        createdAt: '2026-02-10',
        visibility: 'public',
        showOnPortfolio: true,
        githubLink: 'https://github.com/example/smart-city',
        demoVideoLink: 'https://youtube.com/watch?v=example3',
        instructor: 'Dr. Youssef Kamal',
        instructorEmail: 'dr.youssef@guc.edu.eg',
        collaborators: [
            { name: 'Sara Ali', email: 'sara.ali@student.guc.edu.eg', role: 'Collaborator' },
            { name: 'Dr. Youssef Kamal', email: 'dr.youssef@guc.edu.eg', role: 'Course Instructor' }
        ],
        ratings: [{ instructorEmail: 'dr.youssef@guc.edu.eg', instructorName: 'Dr. Youssef Kamal', stars: 3 }],
        isMock: true,
    },
    {
        id: 4,
        title: 'GUC Campus Navigator',
        author: 'Salma Khaled',
        authorEmail: 'salma.khaled@student.guc.edu.eg',
        faculty: 'MET',
        course: 'CSEN 401: Computer Science 1',
        description: 'An interactive mobile app designed to help freshmen easily find their lecture halls, labs, and the best food spots on campus. Includes an AR overlay mode for in-corridor navigation.',
        programmingLanguages: 'Java, Android SDK',
        tags: ['Java', 'Mobile App', 'Android'],
        createdAt: '2026-02-20',
        visibility: 'public',
        showOnPortfolio: true,
        githubLink: null,
        demoVideoLink: 'https://youtube.com/watch?v=example4',
        instructor: 'Dr. Youssef Kamal',
        instructorEmail: 'dr.youssef@guc.edu.eg',
        collaborators: [
            { name: 'Dr. Youssef Kamal', email: 'dr.youssef@guc.edu.eg', role: 'Course Instructor' }
        ],
        ratings: [],
        isMock: true,
    },
    {
        id: 5,
        title: 'Automated Drone Delivery',
        author: 'Karim Hassan',
        authorEmail: 'karim.hassan@student.guc.edu.eg',
        faculty: 'IET',
        course: 'COMM 1001: Introduction to Robotics',
        description: 'Developed pathfinding algorithms for a quadcopter drone to safely navigate and deliver small packages within university grounds. Uses A* and potential field methods to avoid dynamic obstacles.',
        programmingLanguages: 'Python, ROS, C++',
        tags: ['Robotics', 'Pathfinding', 'Hardware'],
        createdAt: '2026-03-05',
        visibility: 'public',
        showOnPortfolio: true,
        githubLink: 'https://github.com/example/drone-delivery',
        demoVideoLink: null,
        instructor: null,
        instructorEmail: null,
        collaborators: [],
        ratings: [],
        isMock: true,
    },
    {
        id: 6,
        title: 'Crypto-Secure Voting System',
        author: 'Nour El-Din',
        authorEmail: 'nour.eldin@student.guc.edu.eg',
        faculty: 'MET',
        course: 'CSEN 501: Advanced Databases',
        description: 'A blockchain-based voting application ensuring tamper-proof student union elections. Each vote is hashed and stored on a private Ethereum chain, with a zero-knowledge proof for anonymity.',
        programmingLanguages: 'Solidity, JavaScript, SQL',
        tags: ['Blockchain', 'Security', 'SQL'],
        createdAt: '2026-03-18',
        visibility: 'public',
        showOnPortfolio: true,
        githubLink: 'https://github.com/example/voting-system',
        demoVideoLink: 'https://youtube.com/watch?v=example6',
        instructor: 'Dr. James Smith',
        instructorEmail: 'dr.smith@guc.edu.eg',
        collaborators: [
            { name: 'Dr. James Smith', email: 'dr.smith@guc.edu.eg', role: 'Course Instructor' }
        ],
        ratings: [{ instructorEmail: 'dr.smith@guc.edu.eg', instructorName: 'Dr. James Smith', stars: 4 }],
        isMock: true,
    },
];
export const dummyUsers = [
    {
        email: "john.doe@student.guc.edu.eg",
        password: "student123",
        role: "Student",
        firstName: "John",
        lastName: "Doe",
        isActive: true
    },
    {
        email: "sara.ahmed@student.guc.edu.eg",
        password: "student123",
        role: "Student",
        firstName: "Sara",
        lastName: "Ahmed",
        isActive: true
    },
    {
        email: "omar.hassan@student.guc.edu.eg",
        password: "student123",
        role: "Student",
        firstName: "Omar",
        lastName: "Hassan",
        isActive: false
    },
    {
        email: "dr.smith@guc.edu.eg",
        password: "instructor123",
        role: "Course Instructor",
        firstName: "James",
        lastName: "Smith",
        isActive: true
    },
    {
        email: "dr.youssef@guc.edu.eg",
        password: "instructor123",
        role: "Course Instructor",
        firstName: "Youssef",
        lastName: "Kamal",
        isActive: true
    },
    {
        email: "contact@techcorp.com",
        password: "employer123",
        role: "Employer",
        companyName: "TechCorp Egypt",
        isActive: true,
        applicationStatus: "Approved"
    },
    {
        email: "hr@startupx.com",
        password: "employer123",
        role: "Employer",
        companyName: "StartupX",
        isActive: true,
        applicationStatus: "Pending"
    },
    {
        email: "jobs@googleegypt.com",
        password: "employer123",
        role: "Employer",
        companyName: "Google Egypt",
        isActive: true,
        applicationStatus: "Pending"
    },
    {
        email: "newadmin@guc.edu.eg",
        password: "admin123",
        role: "Administrator",
        firstName: "Admin",
        lastName: "Two",
        isActive: true
    }
];
export const dummyCourseRequests = [
    {
        id: 1,
        instructorEmail: "dr.smith@guc.edu.eg",
        instructorName: "Dr. James Smith",
        course: "CSEN101: Introduction to Computer Science",
        type: "link",
        status: "pending"
    },
    {
        id: 2,
        instructorEmail: "dr.youssef@guc.edu.eg",
        instructorName: "Dr. Youssef Kamal",
        course: "CSEN401: Computer Science 1",
        type: "link",
        status: "pending"
    },
    {
        id: 3,
        instructorEmail: "dr.smith@guc.edu.eg",
        instructorName: "Dr. James Smith",
        course: "CSEN603: Software Engineering",
        type: "unlink",
        status: "pending"
    },
    {
        id: 4,
        instructorEmail: "dr.youssef@guc.edu.eg",
        instructorName: "Dr. Youssef Kamal",
        course: "CSEN501: Advanced Databases",
        type: "link",
        status: "pending"
    }
];
export const dummyCourses = [
    {
        id: 1,
        name: "Introduction to Computer Science",
        code: "CSEN101"
    },
    {
        id: 2,
        name: "Computer Science 1",
        code: "CSEN401"
    },
    {
        id: 3,
        name: "Software Engineering",
        code: "CSEN603"
    },
    {
        id: 4,
        name: "Advanced Databases",
        code: "CSEN501"
    },
    {
        id: 5,
        name: "Operating Systems",
        code: "CSEN502"
    },
    {
        id: 6,
        name: "Computer Networks",
        code: "CSEN604"
    },
    {
        id: 7,
        name: "Introduction to Robotics",
        code: "COMM1001"
    },
    {
        id: 8,
        name: "Algorithms and Data Structures",
        code: "CSEN301"
    }
];
export const dummyNotifications = [
    // Admin - Course Request notifications
      {
    id: 1,
    role: 'Administrator',
    type: 'Course Request',
    message: 'Dr. James Smith has requested to link to course: CSEN101: Introduction to Computer Science',
    isRead: false,
    date: '2026-05-01'
},
{
    id: 2,
    role: 'Administrator',
    type: 'Course Request',
    message: 'Dr. Youssef Kamal has requested to link to course: CSEN401: Computer Science 1',
    isRead: false,
    date: '2026-05-02'
},
{
    id: 3,
    role: 'Administrator',
    type: 'Course Request',
    message: 'Dr. James Smith has requested to unlink from course: CSEN603: Software Engineering',
    isRead: false,
    date: '2026-05-03'
},
{
    id: 13,
    role: 'Administrator',
    type: 'Course Request',
    message: 'Dr. Youssef Kamal has requested to link to course: CSEN501: Advanced Databases',
    isRead: false,
    date: '2026-05-04'
},

    // Student - Project Flagged notifications
    {
        id: 4,
        role: 'Student',
        type: 'Project Flagged',
        message: 'Your project "AI Traffic Optimizer" has been flagged. Reason: Contains plagiarized content from external sources.',
        isRead: false,
        date: '2026-05-01'
    },
    {
        id: 5,
        role: 'Student',
        type: 'Project Flagged',
        message: 'Your project "Smart Health Monitor" has been flagged. Reason: Inappropriate content detected in the project description.',
        isRead: true,
        date: '2026-05-02'
    },

    // Student - Internship notifications
    {
        id: 6,
        role: 'Student',
        type: 'Internship',
        message: 'Your application to "Software Engineer Intern" at TechCorp Egypt has been accepted. Congratulations!',
        isRead: false,
        date: '2026-05-03'
    },
    {
        id: 7,
        role: 'Student',
        type: 'Internship',
        message: 'Your application to "Data Analyst Intern" at StartupX has been rejected.',
        isRead: true,
        date: '2026-05-04'
    },

    // Student - Message notifications
    {
        id: 8,
        role: 'Student',
        type: 'Message',
        message: 'Dr. James Smith sent you a message.',
        isRead: false,
        date: '2026-05-05'
    },

    // Instructor - Message notifications
    {
        id: 9,
        role: 'Course Instructor',
        type: 'Message',
        message: 'John Doe sent you a message.',
        isRead: false,
        date: '2026-05-01'
    },
    {
        id: 10,
        role: 'Course Instructor',
        type: 'Message',
        message: 'Sara Ahmed sent you a message.',
        isRead: true,
        date: '2026-05-02'
    },

    // Employer - Message notifications
    {
        id: 11,
        role: 'Employer',
        type: 'Message',
        message: 'John Doe sent you a message.',
        isRead: false,
        date: '2026-05-01'
    },
    {
        id: 12,
        role: 'Employer',
        type: 'Message',
        message: 'Sara Ahmed sent you a message.',
        isRead: true,
        date: '2026-05-02'
    },
];
export const dummyStudentsWithProjects = [
    {
        email: "omar.tarek@student.guc.edu.eg",
        password: "student123",
        role: "Student",
        firstName: "Omar",
        lastName: "Tarek",
        isActive: true,
        projects: [
            {
                id: 1001,
                title: "AI Traffic Optimizer",
                course: "Bachelor Project",
                description: "A machine learning model that optimizes traffic light timings based on real-time camera feeds.",
                programmingLanguages: "Python, TensorFlow",
                visibility: "public",
                createdAt: "2026-04-01",
                flagged: true,
                flagReason: "Contains plagiarized content from external sources without proper citation.",
                flaggedBy: "dr.smith@guc.edu.eg",
                flaggedByName: "Dr. James Smith",
                flaggedAt: "2026-05-01T10:00:00.000Z",
                isDeactivated: true,
                appeal: null,
                collaborators: [],
                invitations: [],
                tasks: [],
                ratings: [],
                instructorFeedback: [],
                thesisDrafts: [],
                showOnPortfolio: true
            }
        ]
    },
    {
        email: "maya.elnaggar@student.guc.edu.eg",
        password: "student123",
        role: "Student",
        firstName: "Maya",
        lastName: "Elnaggar",
        isActive: true,
        projects: [
            {
                id: 1002,
                title: "Smart Health Monitor",
                course: "Bachelor Project",
                description: "A wearable IoT device that tracks vital signs and alerts emergency services.",
                programmingLanguages: "C++, Arduino",
                visibility: "public",
                createdAt: "2026-04-05",
                flagged: true,
                flagReason: "Inappropriate content detected in the project description.",
                flaggedBy: "dr.youssef@guc.edu.eg",
                flaggedByName: "Dr. Youssef Kamal",
                flaggedAt: "2026-05-02T14:00:00.000Z",
                isDeactivated: true,
                appeal: {
                    message: "I believe my project was flagged incorrectly. The content in my description is purely academic and references published research papers. I kindly request a review of this decision.",
                    submittedAt: "2026-05-03T09:00:00.000Z",
                    status: "Pending"
                },
                collaborators: [],
                invitations: [],
                tasks: [],
                ratings: [],
                instructorFeedback: [],
                thesisDrafts: [],
                showOnPortfolio: true
            },
            {
                id: 1003,
                title: "Eco-Friendly Smart City",
                course: "CSEN603: Software Engineering",
                description: "A simulation dashboard for managing renewable energy grids.",
                programmingLanguages: "React, Node.js",
                visibility: "public",
                createdAt: "2026-03-20",
                flagged: false,
                isDeactivated: false,
                collaborators: [],
                invitations: [],
                tasks: [],
                ratings: [],
                instructorFeedback: [],
                thesisDrafts: [],
                showOnPortfolio: true
            }
        ]
    },
    {
        email: "karim.hassan@student.guc.edu.eg",
        password: "student123",
        role: "Student",
        firstName: "Karim",
        lastName: "Hassan",
        isActive: true,
        projects: [
            {
                id: 1004,
                title: "Crypto-Secure Voting System",
                course: "CSEN501: Advanced Databases",
                description: "A blockchain-based voting application ensuring tamper-proof elections.",
                programmingLanguages: "Solidity, React",
                visibility: "public",
                createdAt: "2026-03-15",
                flagged: true,
                flagReason: "Project contains unverified claims about security vulnerabilities in existing systems.",
                flaggedBy: "admin.admin@guc.edu.eg",
                flaggedByName: "Admin",
                flaggedAt: "2026-05-04T11:00:00.000Z",
                isDeactivated: true,
                appeal: {
                    message: "The security vulnerabilities I mentioned are publicly documented in CVE databases. I have added proper references to all claims. Please reconsider the flag.",
                    submittedAt: "2026-05-05T08:00:00.000Z",
                    status: "Pending"
                },
                collaborators: [],
                invitations: [],
                tasks: [],
                ratings: [],
                instructorFeedback: [],
                thesisDrafts: [],
                showOnPortfolio: true
            }
        ]
    }
];