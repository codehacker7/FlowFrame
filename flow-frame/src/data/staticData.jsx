import React from 'react';

export const mockSprints = [
  {
    id: 'sprint-1',
    name: 'Sprint 1 - Core Features',
    startDate: new Date('2024-01-01'),
    endDate: new Date('2024-01-14'),
    status: 'active',
  },
  {
    id: 'sprint-2',
    name: 'Sprint 2 - Enhanced UI',
    startDate: new Date('2024-01-15'),
    endDate: new Date('2024-01-28'),
    status: 'planning',
  },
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
  }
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
      },
      {
        id: 'ST2',
        title: 'Form Validation',
        description: 'Field checks',
        estimatedHours: 1,
        status: 'in_progress',
        assignee: null,
        isApproved: false,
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
    assignee: null,
    isApproved: false,
    tasks: [],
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
    tasks: [],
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
];

export const getFeaturesBySprint = (sprintId) =>
  mockFeatures.filter((f) => f.sprintId === sprintId);

export const getSprintStatusColor = (status) => {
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

export const getPriorityColor = (priority) => {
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

export const getStatusIcon = (status) => {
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

export const getTicketNumber = (id) => `#${id}`;
