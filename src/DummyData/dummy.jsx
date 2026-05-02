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
        faculty: 'MET',
        course: 'Bachelor Project',
        description: 'A machine learning model that optimizes traffic light timings based on real-time camera feeds to reduce congestion in New Cairo.',
        tags: ['Machine Learning', 'Python', 'Computer Vision']
    },
    {
        id: 2,
        title: 'Smart Health Monitor',
        author: 'Maya Elnaggar',
        faculty: 'IET',
        course: 'Bachelor Project',
        description: 'A wearable IoT device that tracks vital signs and alerts emergency services if abnormal heart rates are detected.',
        tags: ['IoT', 'Embedded Systems', 'C++']
    },
    {
        id: 3,
        title: 'Eco-Friendly Smart City',
        author: 'Omar Tareq',
        faculty: 'Engineering',
        course: 'CSEN 603: Software Engineering',
        description: 'A simulation dashboard for managing renewable energy grids across a modernized urban environment.',
        tags: ['React', 'Data Visualization', 'Sustainability']
    },
    {
        id: 4,
        title: 'GUC Campus Navigator',
        author: 'Salma Khaled',
        faculty: 'MET',
        course: 'CSEN 401: Computer Science 1',
        description: 'An interactive mobile app designed to help freshmen easily find their lecture halls, labs, and the best food spots on campus.',
        tags: ['Java', 'Mobile App', 'Android']
    },
    {
        id: 5,
        title: 'Automated Drone Delivery',
        author: 'Karim Hassan',
        faculty: 'IET',
        course: 'COMM 1001: Introduction to Robotics',
        description: 'Developed pathfinding algorithms for a quadcopter drone to safely navigate and deliver small packages within university grounds.',
        tags: ['Robotics', 'Pathfinding', 'Hardware']
    },
    {
        id: 6,
        title: 'Crypto-Secure Voting System',
        author: 'Nour El-Din',
        faculty: 'MET',
        course: 'CSEN 501: Advanced Databases',
        description: 'A blockchain-based voting application ensuring tamper-proof student union elections.',
        tags: ['Blockchain', 'Security', 'SQL']
    }
];