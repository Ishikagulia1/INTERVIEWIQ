/* eslint-disable no-console */
import connectDB, { disconnectDB } from '../config/db.js';
import User from '../models/User.js';
import Company from '../models/Company.js';
import Question from '../models/Question.js';
import Badge from '../models/Badge.js';
import slugify from './slugify.js';

const companies = [
  {
    name: 'Google',
    description:
      'Google builds products used by billions, from Search and Android to Cloud and YouTube. Interviews emphasize algorithmic problem-solving, system design, and Googleyness (collaboration and leadership).',
    industry: 'Technology',
    website: 'https://careers.google.com',
    headquarters: 'Mountain View, CA',
    difficulty: 'Very Hard',
    hiringProcess: {
      overview: 'Typically starts with a recruiter screen, followed by 1-2 technical phone screens, then an onsite loop of 4-5 rounds.',
      rounds: [
        { roundNumber: 1, title: 'Recruiter Screen', description: 'Background, motivation, and logistics discussion.', duration: '30 mins', type: 'hr' },
        { roundNumber: 2, title: 'Technical Phone Screen', description: 'Live coding on a shared doc, usually 1-2 medium/hard DSA problems.', duration: '45 mins', type: 'technical' },
        { roundNumber: 3, title: 'Onsite - Coding Rounds', description: '2-3 rounds of data structures, algorithms, and coding on a whiteboard.', duration: '45 mins each', type: 'technical' },
        { roundNumber: 4, title: 'System Design', description: 'Design a large-scale distributed system (for experienced roles).', duration: '45 mins', type: 'system-design' },
        { roundNumber: 5, title: 'Googleyness & Leadership', description: 'Behavioral round assessing collaboration, ambiguity handling, and leadership.', duration: '45 mins', type: 'hr' },
      ],
      averageProcessDuration: '4-8 weeks',
    },
    frequentlyAskedTopics: [
      { topic: 'Arrays & Strings', weight: 5 },
      { topic: 'Graphs & Trees', weight: 5 },
      { topic: 'Dynamic Programming', weight: 4 },
      { topic: 'System Design', weight: 4 },
      { topic: 'Behavioral - Leadership', weight: 3 },
    ],
    recommendedPreparation: [
      { title: 'Master graph traversal', description: 'BFS/DFS come up constantly across Google onsite rounds.', resourceUrl: '' },
      { title: 'Practice explaining trade-offs out loud', description: 'Interviewers weigh communication as heavily as correctness.', resourceUrl: '' },
    ],
    tags: ['FAANG', 'Big Tech', 'Search', 'Cloud'],
    popularityScore: 98,
  },
  {
    name: 'Amazon',
    description:
      'Amazon is the world\'s largest e-commerce and cloud computing company. Interviews are heavily anchored around the 16 Leadership Principles alongside strong DSA expectations.',
    industry: 'E-commerce / Cloud',
    website: 'https://amazon.jobs',
    headquarters: 'Seattle, WA',
    difficulty: 'Hard',
    hiringProcess: {
      overview: 'Online assessment, then 1 phone screen, then a 4-5 round "loop" onsite, each mapped to specific Leadership Principles.',
      rounds: [
        { roundNumber: 1, title: 'Online Assessment', description: 'Coding problems plus a work-style survey.', duration: '90 mins', type: 'online-assessment' },
        { roundNumber: 2, title: 'Phone Screen', description: 'One coding problem plus Leadership Principle behavioral questions.', duration: '60 mins', type: 'technical' },
        { roundNumber: 3, title: 'Onsite Loop', description: '4-5 back-to-back interviews mixing coding, system design, and LP-based behavioral questions.', duration: '60 mins each', type: 'technical' },
        { roundNumber: 4, title: 'Bar Raiser', description: 'A trained interviewer outside the team assesses long-term culture fit.', duration: '60 mins', type: 'hr' },
      ],
      averageProcessDuration: '3-6 weeks',
    },
    frequentlyAskedTopics: [
      { topic: 'Leadership Principles', weight: 5 },
      { topic: 'Arrays & Strings', weight: 4 },
      { topic: 'Trees & Graphs', weight: 4 },
      { topic: 'OOP Design', weight: 3 },
      { topic: 'System Design', weight: 3 },
    ],
    recommendedPreparation: [
      { title: 'Learn all 16 Leadership Principles', description: 'Prepare a STAR story for each — they are asked in nearly every round.', resourceUrl: '' },
      { title: 'Practice "Customer Obsession" framing', description: 'Amazon interviewers probe how your decisions impacted customers.', resourceUrl: '' },
    ],
    tags: ['FAANG', 'E-commerce', 'Cloud', 'Leadership Principles'],
    popularityScore: 95,
  },
  {
    name: 'Microsoft',
    description:
      'Microsoft builds Windows, Azure, Office, and a growing AI portfolio. Interviews balance strong CS fundamentals with a collaborative "growth mindset" culture fit assessment.',
    industry: 'Technology',
    website: 'https://careers.microsoft.com',
    headquarters: 'Redmond, WA',
    difficulty: 'Hard',
    hiringProcess: {
      overview: 'Recruiter screen, then 1 technical phone screen, then a 4-round virtual/onsite loop including an "As Appropriate" (AA) round with a senior leader.',
      rounds: [
        { roundNumber: 1, title: 'Recruiter Screen', description: 'Resume walkthrough and role fit.', duration: '30 mins', type: 'hr' },
        { roundNumber: 2, title: 'Technical Phone Screen', description: 'Live coding, usually one medium DSA problem.', duration: '45 mins', type: 'technical' },
        { roundNumber: 3, title: 'Loop Rounds', description: '3-4 rounds of coding and design, one includes a take-home or whiteboard system design.', duration: '45-60 mins each', type: 'technical' },
        { roundNumber: 4, title: 'As Appropriate (AA) Round', description: 'Senior leader assesses overall fit and growth mindset.', duration: '45 mins', type: 'hr' },
      ],
      averageProcessDuration: '3-5 weeks',
    },
    frequentlyAskedTopics: [
      { topic: 'Data Structures', weight: 5 },
      { topic: 'OOP Design', weight: 4 },
      { topic: 'System Design', weight: 3 },
      { topic: 'Growth Mindset / Behavioral', weight: 4 },
    ],
    recommendedPreparation: [
      { title: 'Review OOP design patterns', description: 'Common in Microsoft\'s design-focused rounds.', resourceUrl: '' },
    ],
    tags: ['Big Tech', 'Cloud', 'Enterprise'],
    popularityScore: 90,
  },
  {
    name: 'Adobe',
    description:
      'Adobe powers Creative Cloud, Document Cloud, and Experience Cloud. Interviews focus on strong fundamentals, product sense, and clean coding practices.',
    industry: 'Software',
    website: 'https://careers.adobe.com',
    headquarters: 'San Jose, CA',
    difficulty: 'Medium',
    hiringProcess: {
      overview: 'Online coding test, then 2-3 technical rounds, then an HR/culture-fit round.',
      rounds: [
        { roundNumber: 1, title: 'Online Coding Test', description: 'Timed DSA problems on an online judge.', duration: '90 mins', type: 'online-assessment' },
        { roundNumber: 2, title: 'Technical Rounds', description: 'DSA plus CS fundamentals (OS, DBMS, OOP).', duration: '45-60 mins each', type: 'technical' },
        { roundNumber: 3, title: 'HR Round', description: 'Culture fit, salary discussion, and offer logistics.', duration: '30 mins', type: 'hr' },
      ],
      averageProcessDuration: '2-4 weeks',
    },
    frequentlyAskedTopics: [
      { topic: 'DSA Fundamentals', weight: 4 },
      { topic: 'OOP & Design Patterns', weight: 4 },
      { topic: 'DBMS', weight: 3 },
    ],
    recommendedPreparation: [{ title: 'Brush up on DBMS normalization', description: 'A recurring topic in Adobe technical rounds.', resourceUrl: '' }],
    tags: ['Creative Software', 'SaaS'],
    popularityScore: 78,
  },
  {
    name: 'Atlassian',
    description:
      'Atlassian builds Jira, Confluence, and Trello. Known for values-driven interviews ("Open company, no bullshit") alongside solid engineering rounds.',
    industry: 'Software / Collaboration Tools',
    website: 'https://www.atlassian.com/company/careers',
    headquarters: 'Sydney, Australia',
    difficulty: 'Medium',
    hiringProcess: {
      overview: 'Recruiter call, technical screen, then a values-based behavioral round alongside technical/system design rounds.',
      rounds: [
        { roundNumber: 1, title: 'Recruiter Call', description: 'Role and motivation discussion.', duration: '30 mins', type: 'hr' },
        { roundNumber: 2, title: 'Technical Screen', description: 'Live coding on a shared editor.', duration: '60 mins', type: 'technical' },
        { roundNumber: 3, title: 'Values Interview', description: 'Deep dive on Atlassian\'s company values with behavioral questions.', duration: '45 mins', type: 'hr' },
        { roundNumber: 4, title: 'System Design & Coding', description: 'Combined round for architecture and implementation.', duration: '60 mins', type: 'system-design' },
      ],
      averageProcessDuration: '3-4 weeks',
    },
    frequentlyAskedTopics: [
      { topic: 'Company Values', weight: 5 },
      { topic: 'System Design', weight: 3 },
      { topic: 'Data Structures', weight: 3 },
    ],
    recommendedPreparation: [{ title: 'Read Atlassian\'s values page', description: 'Values questions are non-negotiable in every loop.', resourceUrl: '' }],
    tags: ['SaaS', 'Collaboration Tools'],
    popularityScore: 72,
  },
  {
    name: 'Oracle',
    description:
      'Oracle is a leader in enterprise database software and cloud infrastructure. Interviews are CS-fundamentals heavy, especially DBMS and OS.',
    industry: 'Enterprise Software',
    website: 'https://careers.oracle.com',
    headquarters: 'Austin, TX',
    difficulty: 'Medium',
    hiringProcess: {
      overview: 'Written test, then 2-3 technical rounds, then HR.',
      rounds: [
        { roundNumber: 1, title: 'Written / Online Test', description: 'Aptitude plus core CS MCQs and coding.', duration: '60 mins', type: 'online-assessment' },
        { roundNumber: 2, title: 'Technical Interviews', description: 'DSA, DBMS, and OS fundamentals.', duration: '45 mins each', type: 'technical' },
        { roundNumber: 3, title: 'HR Round', description: 'Final culture-fit and offer discussion.', duration: '30 mins', type: 'hr' },
      ],
      averageProcessDuration: '2-3 weeks',
    },
    frequentlyAskedTopics: [
      { topic: 'DBMS', weight: 5 },
      { topic: 'Operating Systems', weight: 4 },
      { topic: 'SQL', weight: 4 },
    ],
    recommendedPreparation: [{ title: 'Practice SQL query writing', description: 'Expect live SQL problems in technical rounds.', resourceUrl: '' }],
    tags: ['Enterprise', 'Database'],
    popularityScore: 65,
  },
  {
    name: 'Flipkart',
    description:
      'Flipkart is India\'s leading e-commerce marketplace. Interviews emphasize DSA, system design for high-scale commerce systems, and product thinking.',
    industry: 'E-commerce',
    website: 'https://www.flipkartcareers.com',
    headquarters: 'Bengaluru, India',
    difficulty: 'Hard',
    hiringProcess: {
      overview: 'Online assessment, 2 technical rounds, a system design round, and a hiring manager round.',
      rounds: [
        { roundNumber: 1, title: 'Online Assessment', description: 'DSA problems on an online judge.', duration: '90 mins', type: 'online-assessment' },
        { roundNumber: 2, title: 'Technical Rounds', description: 'DSA and problem-solving, progressively harder.', duration: '60 mins each', type: 'technical' },
        { roundNumber: 3, title: 'System Design', description: 'Design a scalable e-commerce feature (e.g. inventory, checkout).', duration: '60 mins', type: 'system-design' },
        { roundNumber: 4, title: 'Hiring Manager Round', description: 'Team fit and project deep-dive.', duration: '45 mins', type: 'managerial' },
      ],
      averageProcessDuration: '3-5 weeks',
    },
    frequentlyAskedTopics: [
      { topic: 'System Design', weight: 5 },
      { topic: 'Dynamic Programming', weight: 4 },
      { topic: 'Scalability', weight: 4 },
    ],
    recommendedPreparation: [{ title: 'Study e-commerce system design case studies', description: 'Inventory, cart, and payments systems come up often.', resourceUrl: '' }],
    tags: ['E-commerce', 'India Tech'],
    popularityScore: 74,
  },
  {
    name: 'Uber',
    description:
      'Uber operates a global rideshare and delivery marketplace at massive scale. Interviews focus heavily on system design and real-time distributed systems.',
    industry: 'Mobility / Logistics',
    website: 'https://www.uber.com/careers',
    headquarters: 'San Francisco, CA',
    difficulty: 'Hard',
    hiringProcess: {
      overview: 'Phone screen, then an onsite loop with coding, system design, and a "Craft" values round.',
      rounds: [
        { roundNumber: 1, title: 'Phone Screen', description: 'One DSA problem, live coding.', duration: '45 mins', type: 'technical' },
        { roundNumber: 2, title: 'Coding Rounds', description: '2 rounds of data structures and algorithms.', duration: '45 mins each', type: 'technical' },
        { roundNumber: 3, title: 'System Design', description: 'Design a real-time, high-throughput system (e.g. matching drivers to riders).', duration: '60 mins', type: 'system-design' },
        { roundNumber: 4, title: 'Values / Craft Interview', description: 'Behavioral round assessing Uber\'s cultural norms.', duration: '45 mins', type: 'hr' },
      ],
      averageProcessDuration: '3-5 weeks',
    },
    frequentlyAskedTopics: [
      { topic: 'Distributed Systems', weight: 5 },
      { topic: 'System Design', weight: 5 },
      { topic: 'Concurrency', weight: 3 },
    ],
    recommendedPreparation: [{ title: 'Study geo-distributed matching systems', description: 'A recurring theme given Uber\'s core business.', resourceUrl: '' }],
    tags: ['Mobility', 'Real-Time Systems'],
    popularityScore: 80,
  },
  {
    name: 'Walmart',
    description:
      'Walmart Global Tech powers the technology behind the world\'s largest retailer, spanning e-commerce, supply chain, and cloud infrastructure at massive scale.',
    industry: 'Retail Technology',
    website: 'https://tech.walmart.com/careers',
    headquarters: 'Bentonville, AR',
    difficulty: 'Medium',
    hiringProcess: {
      overview: 'Online assessment, 2 technical rounds, and a hiring manager / culture round.',
      rounds: [
        { roundNumber: 1, title: 'Online Assessment', description: 'DSA and aptitude test.', duration: '90 mins', type: 'online-assessment' },
        { roundNumber: 2, title: 'Technical Rounds', description: 'DSA plus system design fundamentals for scale.', duration: '45-60 mins each', type: 'technical' },
        { roundNumber: 3, title: 'Hiring Manager Round', description: 'Team fit and behavioral assessment.', duration: '30 mins', type: 'managerial' },
      ],
      averageProcessDuration: '2-4 weeks',
    },
    frequentlyAskedTopics: [
      { topic: 'Data Structures', weight: 4 },
      { topic: 'Supply Chain Systems Design', weight: 3 },
      { topic: 'Scalability', weight: 3 },
    ],
    recommendedPreparation: [{ title: 'Understand retail-scale system design', description: 'Inventory and logistics systems are common design prompts.', resourceUrl: '' }],
    tags: ['Retail', 'E-commerce', 'Supply Chain'],
    popularityScore: 68,
  },
  {
    name: 'Goldman Sachs',
    description:
      'Goldman Sachs is a leading global investment bank with a large engineering organization building trading, risk, and client-facing platforms.',
    industry: 'Financial Services',
    website: 'https://www.goldmansachs.com/careers',
    headquarters: 'New York, NY',
    difficulty: 'Hard',
    hiringProcess: {
      overview: 'Online coding test (HackerRank), then 3-4 rounds mixing technical depth and behavioral fit, often via "Superday".',
      rounds: [
        { roundNumber: 1, title: 'Online Coding Test', description: 'HackerRank-style DSA problems.', duration: '90 mins', type: 'online-assessment' },
        { roundNumber: 2, title: 'Technical Interviews', description: 'DSA, OOP, and CS fundamentals (multiple back-to-back rounds on "Superday").', duration: '45 mins each', type: 'technical' },
        { roundNumber: 3, title: 'Behavioral / Culture Fit', description: 'Assessing communication, teamwork, and financial industry interest.', duration: '30 mins', type: 'hr' },
      ],
      averageProcessDuration: '3-6 weeks',
    },
    frequentlyAskedTopics: [
      { topic: 'Data Structures', weight: 4 },
      { topic: 'OOP Design', weight: 4 },
      { topic: 'Behavioral - Communication', weight: 4 },
    ],
    recommendedPreparation: [{ title: 'Prepare "why finance/tech" narrative', description: 'Goldman interviewers probe motivation for the industry specifically.', resourceUrl: '' }],
    tags: ['Finance', 'Investment Banking'],
    popularityScore: 70,
  },
];

const badges = [
  { name: 'First Steps', description: 'Complete your first mock interview.', icon: 'footprints', category: 'Interviews', criteria: { type: 'interviews_completed', threshold: 1 }, xpReward: 25, rarity: 'Common' },
  { name: 'Getting Serious', description: 'Complete 10 mock interviews.', icon: 'target', category: 'Interviews', criteria: { type: 'interviews_completed', threshold: 10 }, xpReward: 100, rarity: 'Rare' },
  { name: 'Interview Veteran', description: 'Complete 50 mock interviews.', icon: 'trophy', category: 'Interviews', criteria: { type: 'interviews_completed', threshold: 50 }, xpReward: 300, rarity: 'Epic' },
  { name: '3-Day Streak', description: 'Practice 3 days in a row.', icon: 'flame', category: 'Streak', criteria: { type: 'streak_days', threshold: 3 }, xpReward: 30, rarity: 'Common' },
  { name: '7-Day Streak', description: 'Practice 7 days in a row.', icon: 'flame', category: 'Streak', criteria: { type: 'streak_days', threshold: 7 }, xpReward: 75, rarity: 'Rare' },
  { name: '30-Day Streak', description: 'Practice 30 days in a row.', icon: 'flame', category: 'Streak', criteria: { type: 'streak_days', threshold: 30 }, xpReward: 500, rarity: 'Legendary' },
  { name: 'High Achiever', description: 'Maintain an average interview score of 7 or above.', icon: 'star', category: 'Score', criteria: { type: 'average_score', threshold: 7 }, xpReward: 150, rarity: 'Rare' },
  { name: 'Interview Master', description: 'Maintain an average interview score of 9 or above.', icon: 'award', category: 'Score', criteria: { type: 'average_score', threshold: 9 }, xpReward: 400, rarity: 'Legendary' },
  { name: 'Question Grinder', description: 'Attempt 100 practice questions.', icon: 'brain', category: 'Interviews', criteria: { type: 'questions_attempted', threshold: 100 }, xpReward: 150, rarity: 'Rare' },
  { name: 'Resume Ready', description: 'Achieve an ATS score of 80 or above.', icon: 'file-check', category: 'Resume', criteria: { type: 'ats_score', threshold: 80 }, xpReward: 100, rarity: 'Rare' },
  { name: 'Resume Perfectionist', description: 'Achieve an ATS score of 95 or above.', icon: 'file-check-2', category: 'Resume', criteria: { type: 'ats_score', threshold: 95 }, xpReward: 250, rarity: 'Epic' },
  { name: 'Company Explorer', description: 'Complete 5 company-specific mock interviews.', icon: 'building', category: 'Company', criteria: { type: 'company_interviews', threshold: 5 }, xpReward: 120, rarity: 'Rare' },
];

const buildQuestions = (companyIdMap) => [
  // HR / Behavioral
  { text: 'Tell me about yourself.', category: 'HR', topic: 'Introduction', difficulty: 'Easy', expectedDurationSeconds: 90 },
  { text: 'Describe a time you faced a conflict with a teammate and how you resolved it.', category: 'Behavioral', topic: 'Conflict Resolution', difficulty: 'Medium', expectedDurationSeconds: 150 },
  { text: 'Tell me about a time you failed and what you learned from it.', category: 'Behavioral', topic: 'Resilience', difficulty: 'Medium', expectedDurationSeconds: 150 },
  { text: 'Why do you want to work here?', category: 'HR', topic: 'Motivation', difficulty: 'Easy', expectedDurationSeconds: 90 },
  { text: 'Describe a situation where you had to lead a project without formal authority.', category: 'Behavioral', topic: 'Leadership', difficulty: 'Hard', expectedDurationSeconds: 180 },
  { text: 'How do you prioritize tasks when everything feels urgent?', category: 'Behavioral', topic: 'Time Management', difficulty: 'Medium', expectedDurationSeconds: 120 },
  { text: 'Tell me about a time you disagreed with your manager\'s decision.', category: 'Behavioral', topic: 'Communication', difficulty: 'Medium', expectedDurationSeconds: 150 },
  { text: 'Where do you see yourself in five years?', category: 'HR', topic: 'Career Goals', difficulty: 'Easy', expectedDurationSeconds: 90 },
  { text: 'Describe a project you are most proud of and your specific contribution.', category: 'Behavioral', topic: 'Ownership', difficulty: 'Medium', expectedDurationSeconds: 150 },
  { text: 'How do you handle receiving critical feedback?', category: 'Behavioral', topic: 'Growth Mindset', difficulty: 'Easy', expectedDurationSeconds: 120 },

  // Technical - DSA
  { text: 'Explain the difference between an array and a linked list, including time complexity trade-offs.', category: 'Technical', topic: 'Data Structures', difficulty: 'Easy', expectedDurationSeconds: 120 },
  { text: 'Walk through how you would detect a cycle in a linked list.', category: 'Technical', topic: 'Linked Lists', difficulty: 'Medium', expectedDurationSeconds: 150 },
  { text: 'Explain how a hash map works internally, including collision handling.', category: 'Technical', topic: 'Hash Maps', difficulty: 'Medium', expectedDurationSeconds: 150 },
  { text: 'How would you find the shortest path in an unweighted graph? Explain your approach.', category: 'Technical', topic: 'Graphs & Trees', difficulty: 'Medium', expectedDurationSeconds: 180 },
  { text: 'Explain the difference between BFS and DFS, and when you would use each.', category: 'Technical', topic: 'Graphs & Trees', difficulty: 'Medium', expectedDurationSeconds: 150 },
  { text: 'Describe an approach to solve a problem using dynamic programming. Walk through your thought process.', category: 'Technical', topic: 'Dynamic Programming', difficulty: 'Hard', expectedDurationSeconds: 210 },
  { text: 'What is the time complexity of quicksort in the average and worst case, and why?', category: 'Technical', topic: 'Sorting Algorithms', difficulty: 'Medium', expectedDurationSeconds: 120 },
  { text: 'Explain how you would design a rate limiter for an API.', category: 'System-Design', topic: 'System Design', difficulty: 'Hard', expectedDurationSeconds: 240 },
  { text: 'How would you design a URL shortening service like bit.ly?', category: 'System-Design', topic: 'System Design', difficulty: 'Hard', expectedDurationSeconds: 300 },
  { text: 'Explain the CAP theorem and its implications for distributed systems.', category: 'Technical', topic: 'Distributed Systems', difficulty: 'Hard', expectedDurationSeconds: 180 },
  { text: 'What are the differences between SQL and NoSQL databases, and when would you choose each?', category: 'Technical', topic: 'DBMS', difficulty: 'Medium', expectedDurationSeconds: 150 },
  { text: 'Explain database normalization and why it matters.', category: 'Technical', topic: 'DBMS', difficulty: 'Medium', expectedDurationSeconds: 150 },
  { text: 'What is the difference between processes and threads?', category: 'Technical', topic: 'Operating Systems', difficulty: 'Medium', expectedDurationSeconds: 120 },
  { text: 'Explain the four pillars of Object-Oriented Programming with examples.', category: 'Technical', topic: 'OOP Design', difficulty: 'Easy', expectedDurationSeconds: 150 },
  { text: 'How would you design a scalable notification system?', category: 'System-Design', topic: 'System Design', difficulty: 'Hard', expectedDurationSeconds: 300 },
  { text: 'Explain how garbage collection works in modern programming languages.', category: 'Technical', topic: 'Memory Management', difficulty: 'Medium', expectedDurationSeconds: 150 },
  { text: 'Write a SQL query to find the second-highest salary in an employee table. Explain your approach verbally.', category: 'Technical', topic: 'SQL', difficulty: 'Medium', expectedDurationSeconds: 150 },
  { text: 'What is REST, and what makes an API RESTful?', category: 'Technical', topic: 'APIs', difficulty: 'Easy', expectedDurationSeconds: 120 },
  { text: 'Explain how you would handle race conditions in a multi-threaded application.', category: 'Technical', topic: 'Concurrency', difficulty: 'Hard', expectedDurationSeconds: 180 },
  { text: 'Design a scalable e-commerce checkout and payment system.', category: 'System-Design', topic: 'Scalability', difficulty: 'Hard', expectedDurationSeconds: 300 },

  // Company-specific
  { text: 'Tell me about a time you demonstrated Amazon\'s "Customer Obsession" leadership principle.', category: 'Company-Specific', topic: 'Leadership Principles', difficulty: 'Medium', expectedDurationSeconds: 180, companySlug: 'amazon' },
  { text: 'Describe a situation where you had to "Deliver Results" under a tight deadline.', category: 'Company-Specific', topic: 'Leadership Principles', difficulty: 'Medium', expectedDurationSeconds: 180, companySlug: 'amazon' },
  { text: 'How would you design Google Search\'s autocomplete feature?', category: 'Company-Specific', topic: 'System Design', difficulty: 'Hard', expectedDurationSeconds: 300, companySlug: 'google' },
  { text: 'Describe a time you showed "Googleyness" by helping a colleague succeed.', category: 'Company-Specific', topic: 'Behavioral - Leadership', difficulty: 'Medium', expectedDurationSeconds: 150, companySlug: 'google' },
  { text: 'How would you design a real-time ride-matching system for a service like Uber?', category: 'Company-Specific', topic: 'System Design', difficulty: 'Hard', expectedDurationSeconds: 300, companySlug: 'uber' },
  { text: 'How would you design Flipkart\'s inventory management system to handle flash sales?', category: 'Company-Specific', topic: 'System Design', difficulty: 'Hard', expectedDurationSeconds: 300, companySlug: 'flipkart' },
  { text: 'Tell me about a time you embodied Atlassian\'s value of "Open company, no bullshit".', category: 'Company-Specific', topic: 'Company Values', difficulty: 'Medium', expectedDurationSeconds: 150, companySlug: 'atlassian' },
  { text: 'Why are you interested in working in financial technology at Goldman Sachs specifically?', category: 'Company-Specific', topic: 'Behavioral - Communication', difficulty: 'Easy', expectedDurationSeconds: 120, companySlug: 'goldman-sachs' },
].map((q) => ({
  ...q,
  company: q.companySlug ? companyIdMap[q.companySlug] || null : null,
}));

const sampleUsers = [
  { name: 'Admin User', email: 'admin@interviewiq.com', password: 'Admin@1234', role: 'admin', isEmailVerified: true },
  { name: 'Priya Sharma', email: 'priya.student@interviewiq.com', password: 'Student@1234', role: 'student', isEmailVerified: true },
  { name: 'Daniel Kim', email: 'daniel.student@interviewiq.com', password: 'Student@1234', role: 'student', isEmailVerified: true },
  { name: 'Aisha Bello', email: 'aisha.student@interviewiq.com', password: 'Student@1234', role: 'student', isEmailVerified: true },
];

const seed = async () => {
  await connectDB();

  console.log('Clearing existing seed-managed collections...');
  await Promise.all([
    User.deleteMany({ email: { $in: sampleUsers.map((u) => u.email) } }),
    Company.deleteMany({ name: { $in: companies.map((c) => c.name) } }),
    Badge.deleteMany({ name: { $in: badges.map((b) => b.name) } }),
  ]);

  console.log('Seeding companies...');
  const createdCompanies = await Company.insertMany(
    companies.map((c) => ({ ...c, slug: slugify(c.name) }))
  );
  const companyIdMap = createdCompanies.reduce((map, c) => {
    map[c.slug] = c._id;
    return map;
  }, {});

  console.log('Seeding badges...');
  await Badge.insertMany(badges);

  console.log('Clearing previously seeded questions tied to these companies...');
  await Question.deleteMany({ company: { $in: Object.values(companyIdMap) } });
  await Question.deleteMany({ topic: { $in: ['Introduction', 'Conflict Resolution', 'Resilience', 'Motivation'] } });

  console.log('Seeding questions...');
  const questions = buildQuestions(companyIdMap).map(({ companySlug, ...q }) => q);
  await Question.insertMany(questions);

  console.log('Seeding users (passwords hashed automatically via model pre-save hook)...');
  for (const userData of sampleUsers) {
    // eslint-disable-next-line no-await-in-loop
    await User.create(userData);
  }

  console.log('\n✅ Seed complete!');
  console.log(`   Companies: ${createdCompanies.length}`);
  console.log(`   Badges: ${badges.length}`);
  console.log(`   Questions: ${questions.length}`);
  console.log(`   Users: ${sampleUsers.length}`);
  console.log('\nSample login credentials:');
  console.log('   Admin:   admin@interviewiq.com / Admin@1234');
  console.log('   Student: priya.student@interviewiq.com / Student@1234');

  await disconnectDB();
  process.exit(0);
};

seed().catch(async (error) => {
  console.error('Seed failed:', error);
  await disconnectDB();
  process.exit(1);
});
