import { UserProfile, Job, Assessment, Question, Submission, SkillTaxonomy, AuditLog } from '../types';

export const INITIAL_USERS: UserProfile[] = [
  {
    id: 'user-cand-1',
    email: 'alex.chen@example.com',
    full_name: 'Alex Chen',
    role: 'candidate',
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    headline: 'Senior Full Stack TypeScript & React Developer',
    phone: '+1 (555) 234-5678',
    skills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Docker'],
    experience_years: 5,
    location: 'San Francisco, CA',
    resume_name: 'Alex_Chen_CV_2026.pdf',
    resume_summary: '5+ years experience building cloud SaaS web applications using React, TypeScript, Node.js, and GraphQL. Strong knowledge of Web Vitals and frontend optimization.',
    created_at: '2026-01-15T09:00:00Z'
  },
  {
    id: 'user-cand-2',
    email: 'sarah.jenkins@example.com',
    full_name: 'Sarah Jenkins',
    role: 'candidate',
    avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    headline: 'Backend Systems & Cloud Engineer',
    phone: '+1 (555) 876-5432',
    skills: ['Node.js', 'Python', 'PostgreSQL', 'Docker', 'System Architecture'],
    experience_years: 4,
    location: 'Austin, TX',
    resume_name: 'Sarah_Jenkins_Software_Engineer.pdf',
    resume_summary: 'Backend software engineer specialized in high-throughput distributed APIs, PostgreSQL query tuning, and Dockerized microservice architecture.',
    created_at: '2026-02-01T11:20:00Z'
  },
  {
    id: 'user-cand-3',
    email: 'marcus.vance@example.com',
    full_name: 'Marcus Vance',
    role: 'candidate',
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    headline: 'Frontend React Architect',
    phone: '+1 (555) 345-6789',
    skills: ['React', 'TypeScript', 'Tailwind CSS', 'Redux', 'Jest'],
    experience_years: 6,
    location: 'Seattle, WA',
    resume_name: 'Marcus_Vance_Resume.pdf',
    resume_summary: 'Lead frontend architect specializing in UI design systems, micro-frontends, state management performance, and automated e2e testing.',
    created_at: '2026-02-10T14:30:00Z'
  },
  {
    id: 'user-rec-1',
    email: 'recruiter@techcorp.com',
    full_name: 'Elena Rostova',
    role: 'recruiter',
    avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
    headline: 'Technical Talent Acquisition Lead @ TechCorp Inc.',
    company_name: 'TechCorp Solutions',
    skills: ['IT Hiring', 'Technical Sourcing', 'Assessment Design'],
    location: 'New York, NY',
    created_at: '2026-01-01T08:00:00Z'
  },
  {
    id: 'user-admin-1',
    email: 'admin@iq200.io',
    full_name: 'David Vance (Admin)',
    role: 'admin',
    avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    headline: 'IQ200 Platform Super Admin',
    company_name: 'IQ200 Inc.',
    skills: ['System Management', 'RBAC', 'Platform Compliance'],
    location: 'Global Hub',
    created_at: '2026-01-01T00:00:00Z'
  }
];

export const INITIAL_SKILLS: SkillTaxonomy[] = [
  { id: 'sk-1', name: 'React', category: 'Frontend', question_count: 24 },
  { id: 'sk-2', name: 'TypeScript', category: 'Frontend', question_count: 20 },
  { id: 'sk-3', name: 'Node.js', category: 'Backend', question_count: 18 },
  { id: 'sk-4', name: 'PostgreSQL', category: 'Database', question_count: 15 },
  { id: 'sk-5', name: 'Docker', category: 'DevOps', question_count: 12 },
  { id: 'sk-6', name: 'Python', category: 'AI & Data', question_count: 22 },
  { id: 'sk-7', name: 'System Architecture', category: 'System Architecture', question_count: 16 },
  { id: 'sk-8', name: 'Tailwind CSS', category: 'Frontend', question_count: 10 }
];

export const INITIAL_JOBS: Job[] = [
  {
    id: 'job-1',
    recruiter_id: 'user-rec-1',
    recruiter_name: 'Elena Rostova',
    company_name: 'TechCorp Solutions',
    title: 'Senior Frontend Engineer (React & TS)',
    department: 'Engineering',
    location: 'San Francisco, CA (Remote Option)',
    type: 'Full-time',
    experience_level: 'Senior',
    salary_range: '$140,000 - $175,000',
    description: 'We are seeking an exceptional Senior Frontend Engineer to architect scalable React 19 web applications. You will collaborate closely with UI/UX designers and backend team to deliver lightning-fast interactive dashboards.',
    requirements: [
      '5+ years with React and TypeScript ecosystem',
      'Deep understanding of state management, custom hooks, and rendering optimization',
      'Experience with Tailwind CSS and responsive layout systems',
      'Familiarity with REST and GraphQL APIs'
    ],
    required_skills: ['React', 'TypeScript', 'Tailwind CSS'],
    status: 'open',
    created_at: '2026-02-01T10:00:00Z',
    assessment_id: 'ass-1'
  },
  {
    id: 'job-2',
    recruiter_id: 'user-rec-1',
    recruiter_name: 'Elena Rostova',
    company_name: 'TechCorp Solutions',
    title: 'Backend Node.js & Distributed Systems Engineer',
    department: 'Core Platform',
    location: 'Austin, TX / Remote',
    type: 'Full-time',
    experience_level: 'Senior',
    salary_range: '$150,000 - $185,000',
    description: 'Join our Core Platform team to build ultra-low-latency backend microservices in Node.js and PostgreSQL. You will design fault-tolerant API servers handling thousands of concurrent assessment submissions.',
    requirements: [
      '4+ years building production Node.js server microservices',
      'Proficiency in PostgreSQL, indexing strategies, and database ACID properties',
      'Experience with Docker, Kubernetes, and CI/CD pipelines',
      'Solid grasp of modern REST and WebSocket real-time patterns'
    ],
    required_skills: ['Node.js', 'PostgreSQL', 'Docker', 'System Architecture'],
    status: 'open',
    created_at: '2026-02-03T14:15:00Z',
    assessment_id: 'ass-2'
  },
  {
    id: 'job-3',
    recruiter_id: 'user-rec-1',
    recruiter_name: 'Elena Rostova',
    company_name: 'TechCorp Solutions',
    title: 'Full Stack TypeScript Developer',
    department: 'Product Growth',
    location: 'Remote',
    type: 'Full-time',
    experience_level: 'Mid',
    salary_range: '$120,000 - $145,000',
    description: 'Looking for a versatile Full Stack Developer skilled in React, Node.js, and PostgreSQL. You will build end-to-end user features from DB schema design to UI component rendering.',
    requirements: [
      '3+ years full stack development experience',
      'Strong React and Node.js fundamentals',
      'Comfortable writing complex SQL queries and API routes'
    ],
    required_skills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
    status: 'open',
    created_at: '2026-02-05T09:30:00Z',
    assessment_id: 'ass-3'
  }
];

export const INITIAL_QUESTIONS: Question[] = [
  // Assessment 1: Senior React & TypeScript Questions
  {
    id: 'q-101',
    assessment_id: 'ass-1',
    question_text: 'In React 18+, which hook is specifically designed for subcribing to external data stores with automatic concurrent rendering support?',
    options: [
      'useSyncExternalStore',
      'useExternalState',
      'useDeferredValue',
      'useLayoutEffect'
    ],
    correct_option: 0,
    difficulty: 'hard',
    skill_tag: 'React',
    explanation: 'useSyncExternalStore is a React Hook recommended for reading and subscribing from external data stores safely in concurrent rendering mode.',
    points: 1
  },
  {
    id: 'q-102',
    assessment_id: 'ass-1',
    question_text: 'What is the primary difference between TypeScript "type" alias and "interface" regarding declaration merging?',
    options: [
      'Interfaces can be redeclared to merge fields, whereas type aliases cannot be merged by repeating their name',
      'Type aliases support declaration merging automatically while interfaces throw a compiler error',
      'Both support declaration merging identically in TypeScript 5+',
      'Interfaces only support primitive union types'
    ],
    correct_option: 0,
    difficulty: 'medium',
    skill_tag: 'TypeScript',
    explanation: 'Multiple interface declarations with the same name in the same scope merge their members. Type aliases cannot be redeclared.',
    points: 1
  },
  {
    id: 'q-103',
    assessment_id: 'ass-1',
    question_text: 'Which React hook should be used to prevent expensive computational re-calculations across renders unless specific dependencies change?',
    options: [
      'useCallback',
      'useMemo',
      'useRef',
      'useReducer'
    ],
    correct_option: 1,
    difficulty: 'easy',
    skill_tag: 'React',
    explanation: 'useMemo memoizes the computed result of a function and recomputes it only when dependency values change.',
    points: 1
  },
  {
    id: 'q-104',
    assessment_id: 'ass-1',
    question_text: 'In TypeScript, what does the "Omit<T, K>" utility type perform?',
    options: [
      'Constructs a type by selecting specified keys K from T',
      'Constructs a type with all properties of T except those specified in K',
      'Makes all properties of T optional except K',
      'Removes null and undefined from type T'
    ],
    correct_option: 1,
    difficulty: 'medium',
    skill_tag: 'TypeScript',
    explanation: 'Omit<T, K> constructs a type with all properties of T and then removes keys in K.',
    points: 1
  },
  {
    id: 'q-105',
    assessment_id: 'ass-1',
    question_text: 'How does Tailwind CSS v4 optimize CSS generation compared to inline style objects?',
    options: [
      'By compiling utility class declarations into static CSS rules, removing unused classes via tree-shaking and runtime scanning',
      'By generating dynamic runtime JavaScript objects injected into document head on click',
      'By replacing HTML DOM elements with canvas renderings',
      'By creating duplicate CSS files for every browser breakpoint'
    ],
    correct_option: 0,
    difficulty: 'medium',
    skill_tag: 'Tailwind CSS',
    explanation: 'Tailwind CSS compiles utility classes directly into lightweight, pre-processed CSS stylesheets.',
    points: 1
  },

  // Assessment 2: Backend Node.js & Distributed Systems Questions
  {
    id: 'q-201',
    assessment_id: 'ass-2',
    question_text: 'Which phases comprise the Node.js Event Loop in correct execution sequence order?',
    options: [
      'Timers -> Pending Callbacks -> Idle/Prepare -> Poll -> Check -> Close Callbacks',
      'Poll -> Timers -> Check -> Close Callbacks -> Pending Callbacks',
      'Check -> Poll -> Timers -> Pending Callbacks',
      'Timers -> Poll -> Pending Callbacks -> Check'
    ],
    correct_option: 0,
    difficulty: 'hard',
    skill_tag: 'Node.js',
    explanation: 'The Node.js event loop phases execute in: Timers, Pending Callbacks, Idle/Prepare, Poll, Check, Close Callbacks.',
    points: 1
  },
  {
    id: 'q-202',
    assessment_id: 'ass-2',
    question_text: 'In PostgreSQL, what is the default transaction isolation level?',
    options: [
      'Read Uncommitted',
      'Read Committed',
      'Repeatable Read',
      'Serializable'
    ],
    correct_option: 1,
    difficulty: 'medium',
    skill_tag: 'PostgreSQL',
    explanation: 'PostgreSQL defaults to "Read Committed" transaction isolation level.',
    points: 1
  },
  {
    id: 'q-203',
    assessment_id: 'ass-2',
    question_text: 'In Docker containerization, what is the key difference between CMD and ENTRYPOINT in a Dockerfile?',
    options: [
      'ENTRYPOINT sets the default command that can be overridden easily by CLI arguments, CMD cannot be overridden',
      'ENTRYPOINT specifies the container executable that will always run, whereas CMD provides default parameters that can be overridden',
      'CMD runs during image build time, while ENTRYPOINT runs during container startup only',
      'They are completely identical aliases'
    ],
    correct_option: 1,
    difficulty: 'medium',
    skill_tag: 'Docker',
    explanation: 'ENTRYPOINT sets the main executable command. CMD acts as default arguments to ENTRYPOINT or default command.',
    points: 1
  },
  {
    id: 'q-204',
    assessment_id: 'ass-2',
    question_text: 'What does CAP theorem state regarding distributed data systems?',
    options: [
      'A distributed system can simultaneously guarantee Consistency, Availability, and Partition Tolerance under network failure',
      'In the presence of a network partition, a distributed system can choose either Consistency or Availability, but not both',
      'Concurrency and Processing power scale linearly with Partition size',
      'All nodes in a database cluster respond instantly without latent latency'
    ],
    correct_option: 1,
    difficulty: 'hard',
    skill_tag: 'System Architecture',
    explanation: 'CAP theorem states that when network partitions occur (P), a distributed data store can prioritize either Consistency (C) or Availability (A).',
    points: 1
  },

  // Assessment 3: Fullstack TypeScript
  {
    id: 'q-301',
    assessment_id: 'ass-3',
    question_text: 'What is the purpose of middleware in Express.js applications?',
    options: [
      'Functions that have access to the request object (req), response object (res), and next middleware function in the application HTTP cycle',
      'A database driver that translates JSON into raw SQL bytes',
      'A CSS compiler that transforms SASS into inline Tailwind rules',
      'A client-side state store for caching local storage items'
    ],
    correct_option: 0,
    difficulty: 'easy',
    skill_tag: 'Node.js',
    explanation: 'Express middleware functions execute sequentially during the HTTP request-response cycle.',
    points: 1
  },
  {
    id: 'q-302',
    assessment_id: 'ass-3',
    question_text: 'In SQL database design, what does a Foreign Key constraint ensure?',
    options: [
      'Encodes string data into foreign languages',
      'Enforces Referential Integrity by ensuring values in a column match existing values in a primary key column of another table',
      'Encrypts columns with AES-256 keys',
      'Increases database query execution speed by 10x automatically'
    ],
    correct_option: 1,
    difficulty: 'easy',
    skill_tag: 'PostgreSQL',
    explanation: 'Foreign keys enforce referential integrity between tables in relational databases.',
    points: 1
  }
];

export const INITIAL_ASSESSMENTS: Assessment[] = [
  {
    id: 'ass-1',
    job_id: 'job-1',
    job_title: 'Senior Frontend Engineer (React & TS)',
    title: 'Senior React & TypeScript Mastery Assessment',
    description: 'Comprehensive 5-question evaluation testing React 18 concurrent features, TypeScript generics, state optimization, and Tailwind architecture.',
    duration_minutes: 15,
    passing_score: 70,
    total_questions: 5,
    negative_marking: true,
    negative_points_per_wrong: 0.25,
    randomize_questions: true,
    skills_evaluated: ['React', 'TypeScript', 'Tailwind CSS'],
    questions: INITIAL_QUESTIONS.filter(q => q.assessment_id === 'ass-1'),
    created_at: '2026-02-01T10:30:00Z'
  },
  {
    id: 'ass-2',
    job_id: 'job-2',
    job_title: 'Backend Node.js & Distributed Systems Engineer',
    title: 'Node.js & Distributed Systems Technical Evaluation',
    description: 'Evaluation covering Node.js event loop internals, PostgreSQL transaction isolation, Docker containers, and CAP theorem.',
    duration_minutes: 20,
    passing_score: 75,
    total_questions: 4,
    negative_marking: false,
    randomize_questions: false,
    skills_evaluated: ['Node.js', 'PostgreSQL', 'Docker', 'System Architecture'],
    questions: INITIAL_QUESTIONS.filter(q => q.assessment_id === 'ass-2'),
    created_at: '2026-02-03T15:00:00Z'
  },
  {
    id: 'ass-3',
    job_id: 'job-3',
    job_title: 'Full Stack TypeScript Developer',
    title: 'Full Stack TypeScript Core Assessment',
    description: 'Assessment covering Express API middleware, relational SQL schema keys, and React component state management.',
    duration_minutes: 15,
    passing_score: 60,
    total_questions: 2,
    negative_marking: false,
    randomize_questions: false,
    skills_evaluated: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
    questions: INITIAL_QUESTIONS.filter(q => q.assessment_id === 'ass-3'),
    created_at: '2026-02-05T10:00:00Z'
  }
];

export const INITIAL_SUBMISSIONS: Submission[] = [
  {
    id: 'sub-1',
    assessment_id: 'ass-1',
    job_id: 'job-1',
    candidate_id: 'user-cand-1',
    candidate_name: 'Alex Chen',
    candidate_email: 'alex.chen@example.com',
    candidate_avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    score_percentage: 80,
    passed: true,
    status: 'completed',
    answers: { 'q-101': 0, 'q-102': 0, 'q-103': 1, 'q-104': 1, 'q-105': 2 },
    skill_scores: {
      'React': { correct: 2, total: 2, percentage: 100 },
      'TypeScript': { correct: 2, total: 2, percentage: 100 },
      'Tailwind CSS': { correct: 0, total: 1, percentage: 0 }
    },
    time_spent_seconds: 480,
    tab_switch_count: 0,
    pipeline_stage: 'shortlisted',
    created_at: '2026-02-08T11:45:00Z'
  },
  {
    id: 'sub-2',
    assessment_id: 'ass-1',
    job_id: 'job-1',
    candidate_id: 'user-cand-3',
    candidate_name: 'Marcus Vance',
    candidate_email: 'marcus.vance@example.com',
    candidate_avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    score_percentage: 100,
    passed: true,
    status: 'completed',
    answers: { 'q-101': 0, 'q-102': 0, 'q-103': 1, 'q-104': 1, 'q-105': 0 },
    skill_scores: {
      'React': { correct: 2, total: 2, percentage: 100 },
      'TypeScript': { correct: 2, total: 2, percentage: 100 },
      'Tailwind CSS': { correct: 1, total: 1, percentage: 100 }
    },
    time_spent_seconds: 390,
    tab_switch_count: 0,
    pipeline_stage: 'interview_scheduled',
    created_at: '2026-02-09T16:20:00Z'
  },
  {
    id: 'sub-3',
    assessment_id: 'ass-2',
    job_id: 'job-2',
    candidate_id: 'user-cand-2',
    candidate_name: 'Sarah Jenkins',
    candidate_email: 'sarah.jenkins@example.com',
    candidate_avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    score_percentage: 75,
    passed: true,
    status: 'completed',
    answers: { 'q-201': 0, 'q-202': 1, 'q-203': 1, 'q-204': 0 },
    skill_scores: {
      'Node.js': { correct: 1, total: 1, percentage: 100 },
      'PostgreSQL': { correct: 1, total: 1, percentage: 100 },
      'Docker': { correct: 1, total: 1, percentage: 100 },
      'System Architecture': { correct: 0, total: 1, percentage: 0 }
    },
    time_spent_seconds: 620,
    tab_switch_count: 1,
    pipeline_stage: 'shortlisted',
    created_at: '2026-02-10T09:15:00Z'
  }
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log-1',
    timestamp: '2026-02-10T16:20:00Z',
    user_email: 'marcus.vance@example.com',
    user_role: 'candidate',
    action: 'ASSESSMENT_SUBMITTED',
    details: 'Completed Senior React & TypeScript Mastery Assessment with score 100%'
  },
  {
    id: 'log-2',
    timestamp: '2026-02-10T14:10:00Z',
    user_email: 'recruiter@techcorp.com',
    user_role: 'recruiter',
    action: 'CANDIDATE_SHORTLISTED',
    details: 'Shortlisted Marcus Vance for Senior Frontend Engineer role'
  },
  {
    id: 'log-3',
    timestamp: '2026-02-09T11:00:00Z',
    user_email: 'recruiter@techcorp.com',
    user_role: 'recruiter',
    action: 'AI_MCQ_GENERATED',
    details: 'Generated 5 MCQs using Gemini AI for Senior React role'
  }
];
