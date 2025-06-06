import React from 'react';

export const mockSprints = [
  {
    id: 1,
    name: 'Sprint Alpha',
    status: 'active',
    startDate: '2025-06-01',
    endDate: '2025-06-14',
  },
  {
    id: 2,
    name: 'Sprint Beta',
    status: 'completed',
    startDate: '2025-05-15',
    endDate: '2025-05-30',
  },
  {
    id: 3,
    name: 'Sprint Gamma',
    status: 'planned',
    startDate: '2025-06-15',
    endDate: '2025-06-30',
  },
];

export const mockFeatures = [
  {
    id: 'T1',
    sprintId: 1,
    title: 'Design Login Page',
    description: 'Responsive login with OAuth',
    status: 'in_progress',
    estimatedHours: 6,
    priority: 'high',
    assignee: 'Alex',
    isApproved: false,
    tasks: [
      {
        id: 'ST1',
        title: 'OAuth UI',
        description: 'Google login button',
        estimatedHours: 2,
        status: 'done',
        assignee: 'Dana',
        isApproved: false,
        priority: 'high',
      },
      {
        id: 'ST2',
        title: 'Form Validation',
        description: 'Field checks',
        estimatedHours: 1,
        status: 'in_progress',
        assignee: null,
        isApproved: false,
        priority: 'low',
      },
    ],
  },
  {
    id: 'T2',
    sprintId: 1,
    title: 'Set up Firebase Auth',
    description: 'Integrate Firebase',
    status: 'todo',
    estimatedHours: 4,
    priority: 'medium',
    assignee: 'Jamie',
    isApproved: false,
    tasks: [
      {
        id: 'ST3',
        title: 'Firebase Config',
        description: 'Initialize app and set up env variables',
        estimatedHours: 2,
        status: 'todo',
        assignee: 'Jamie',
        isApproved: false,
        priority: 'medium',
      },
    ],
  },
  {
    id: 'T3',
    sprintId: 2,
    title: 'Initial Setup',
    description: 'Vite + React + Tailwind',
    status: 'done',
    estimatedHours: 3,
    priority: 'low',
    assignee: 'Jamie',
    isApproved: false,
    tasks: [
      {
        id: 'ST4',
        title: 'Scaffold Project',
        description: 'Install Vite, Tailwind, and set up folder structure',
        estimatedHours: 3,
        status: 'done',
        assignee: 'Jamie',
        isApproved: false,
        priority: 'low',
      },
    ],
  },
  {
    id: 'T4',
    sprintId: 2,
    title: 'Setup CI/CD',
    description: 'Configure GitHub Actions for deployment',
    status: 'done',
    estimatedHours: 5,
    priority: 'medium',
    assignee: 'Morgan',
    isApproved: false,
    tasks: [
      {
        id: 'ST5',
        title: 'Build Job',
        description: 'Run linter, build, and tests on PR',
        estimatedHours: 2,
        status: 'done',
        assignee: 'Morgan',
        priority: 'medium',
        isApproved: false,
      },
      {
        id: 'ST6',
        title: 'Deploy Job',
        description: 'Deploy to staging',
        estimatedHours: 3,
        status: 'done',
        assignee: 'Alex',
        priority: 'medium',
        isApproved: false,
      },
    ],
  },
  {
    id: 'T5',
    sprintId: 3,
    title: 'User Profile Page',
    description: 'Create UI and API for profile',
    status: 'todo',
    estimatedHours: 7,
    priority: 'high',
    assignee: 'Dana',
    isApproved: false,
    tasks: [
      {
        id: 'ST7',
        title: 'Profile UI',
        description: 'Avatar, username, and email form',
        estimatedHours: 4,
        status: 'todo',
        assignee: 'Dana',
        isApproved: false,
        priority: 'high',
      },
      {
        id: 'ST8',
        title: 'Profile API',
        description: 'GET/PUT endpoints for user profile',
        estimatedHours: 3,
        status: 'todo',
        assignee: null,
        isApproved: false,
        priority: 'medium',
      },
    ],
  },
];

export const mockDevelopers = [
  {
    id: '1',
    name: 'Alex',
    email: 'alex@example.com',
    skills: ['React', 'Firebase'],
    experience: 'senior',
    currentWorkload: 30,
    maxCapacity: 40,
    completedTasks: 22,
    activeFeaturesCount: 2,
    joinedAt: new Date('2023-01-01'),
  },
  {
    id: '2',
    name: 'Dana',
    email: 'dana@example.com',
    skills: ['UI', 'OAuth'],
    experience: 'mid',
    currentWorkload: 26,
    maxCapacity: 40,
    completedTasks: 18,
    activeFeaturesCount: 3,
    joinedAt: new Date('2023-02-01'),
  },
  {
    id: '3',
    name: 'Jamie',
    email: 'jamie@example.com',
    skills: ['Tailwind', 'TypeScript', 'Testing'],
    experience: 'junior',
    currentWorkload: 18,
    maxCapacity: 35,
    completedTasks: 10,
    activeFeaturesCount: 1,
    joinedAt: new Date('2024-01-15'),
  },
  {
    id: '4',
    name: 'Morgan',
    email: 'morgan@example.com',
    skills: ['CI/CD', 'Node.js', 'Docker'],
    experience: 'senior',
    currentWorkload: 32,
    maxCapacity: 40,
    completedTasks: 25,
    activeFeaturesCount: 2,
    joinedAt: new Date('2022-08-01'),
  },
];

export const getFeaturesBySprint = sprintId =>
  mockFeatures.filter(f => f.sprintId === sprintId);

export const getSprintStatusColor = status => {
  switch (status) {
    case 'active':
      return 'bg-blue-100 text-blue-800';
    case 'completed':
      return 'bg-green-100 text-green-800';
    case 'planning':
      return 'bg-purple-100 text-purple-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export const getPriorityColor = priority => {
  switch (priority) {
    case 'high':
      return 'border-red-400';
    case 'medium':
      return 'border-yellow-400';
    case 'low':
      return 'border-green-400';
    default:
      return 'border-gray-300';
  }
};

export const getStatusIcon = status => {
  switch (status) {
    case 'todo':
      return <span className="text-gray-500">🕒</span>;
    case 'in_progress':
      return <span className="text-blue-500">🔧</span>;
    case 'done':
      return <span className="text-green-500">✅</span>;
    default:
      return <span className="text-gray-400">•</span>;
  }
};

export const getTicketNumber = id => `#${id}`;
