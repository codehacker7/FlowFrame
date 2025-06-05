export const sprints = [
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
];

export const tasks = [
  {
    id: 'T1',
    sprintId: 1,
    title: 'Design Login Page',
    description: 'Responsive login with OAuth',
    status: 'in_progress',
    estimatedHours: 6,
    priority: 'high',
    assignee: 'Alex',
    subtasks: [
      {
        id: 'ST1',
        title: 'OAuth UI',
        description: 'Google login button',
        estimatedHours: 2,
        status: 'done',
        assignee: 'Dana',
      },
      {
        id: 'ST2',
        title: 'Form Validation',
        description: 'Field checks',
        estimatedHours: 1,
        status: 'in_progress',
        assignee: null,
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
    subtasks: [],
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
    subtasks: [],
  },
];

export const getTasksBySprint = (sprintId, allTasks) =>
  allTasks.filter((t) => t.sprintId === sprintId);

export const getSprintStatusColor = (status) => {
  switch (status) {
    case 'active':
      return 'bg-blue-100 text-blue-800';
    case 'completed':
      return 'bg-green-100 text-green-800';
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
