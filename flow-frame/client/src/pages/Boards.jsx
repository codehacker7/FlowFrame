import React, { useState } from 'react';
import KanbanBoard from '../components/Board/KanbanBoard';

const Boards = () => {
  const [tasks, setTasks] = useState([
    {
      id: '1',
      title: 'Design user interface',
      description: 'Create wireframes and mockups for the new dashboard',
      status: 'todo',
      priority: 'high',
      assignee: 'John',
      epic: 'Dashboard Redesign',
    },
    {
      id: '2',
      title: 'Implement authentication',
      description: 'Set up user login and registration system',
      status: 'in-progress',
      priority: 'medium',
      assignee: 'Sarah',
      epic: 'User Management',
    },
  ]);

  const handleTaskUpdate = updatedTask => {
    setTasks(prev =>
      prev.map(task => (task.id === updatedTask.id ? updatedTask : task))
    );
  };

  const handleTaskCreate = newTask => {
    setTasks(prev => [...prev, newTask]);
  };

  const handleTaskDelete = taskId => {
    setTasks(prev => prev.filter(task => task.id !== taskId));
  };

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        <KanbanBoard
          tasks={tasks}
          onTaskUpdate={handleTaskUpdate}
          onTaskCreate={handleTaskCreate}
          onTaskDelete={handleTaskDelete}
        />
      </div>
    </div>
  );
};

export default Boards;
