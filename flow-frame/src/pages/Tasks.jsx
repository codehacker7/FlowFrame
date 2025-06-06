import React from 'react';
import SprintBreakdownHeader from '../components/TaskDropdown/SprintBreakdownHeader';

import SprintBreakdown from '../components/TaskDropdown/SprintBreakdown';
import { useState } from 'react';
import {
  sprints,
  getTasksBySprint,
  getSprintStatusColor,
  getPriorityColor,
  getStatusIcon,
  getTicketNumber,
} from '../data/staticData';
import EditTaskModal from '../components/TaskDropdown/EditTaskModal';

const Tasks = () => {
  const [expandedSprints, setExpandedSprints] = useState(new Set());
  const [expandedFeatures, setExpandedFeatures] = useState(new Set());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  const handleTaskEdit = task => {
    console.log('Editing task:', task);
    setSelectedTask(task);
    setIsModalOpen(true);
  };


    const handleFeatureEdit = task => {
    console.log('Editing task:', task);
    setSelectedTask(task);
    setIsModalOpen(true);
  };

    const handleTaskSave = (updatedTask) => {
    console.log('Saving task:', updatedTask);
    setTasks(prevTasks => 
      prevTasks.map(task => 
        task.id === updatedTask.id ? updatedTask : 
        task.subtasks ? {
          ...task,
          subtasks: task.subtasks.map(subtask => 
            subtask.id === updatedTask.id ? updatedTask : subtask
          )
        } : task
      )
    );
    setIsModalOpen(false);
    setSelectedTask(null);
    toast({
      title: "Task updated",
      description: `Task "${updatedTask.title}" has been updated successfully.`,
    });
  };

  const handleTaskDelete = (taskId) => {
    const taskToDelete = tasks.find(t => t.id === taskId) || 
      tasks.flatMap(t => t.subtasks || []).find(st => st.id === taskId);
    
    setTasks(prevTasks => 
      prevTasks.filter(task => task.id !== taskId)
        .map(task => ({
          ...task,
          subtasks: task.subtasks?.filter(subtask => subtask.id !== taskId)
        }))
    );
    
    setIsModalOpen(false);
    setSelectedTask(null);
    toast({
      title: "Task deleted",
      description: `Task "${taskToDelete?.title}" has been deleted.`,
      variant: "destructive",
    });
  };


  const toggleSprintExpansion = id => {
    setExpandedSprints(prev => {
      const newSet = new Set(prev);
      newSet.has(id) ? newSet.delete(id) : newSet.add(id);
      return newSet;
    });
  };

  const toggleFeatureExpansion = id => {
    setExpandedFeatures(prev => {
      const newSet = new Set(prev);
      newSet.has(id) ? newSet.delete(id) : newSet.add(id);
      return newSet;
    });
  };
  return (
    <div className="w-full bg-white">
      <SprintBreakdownHeader />
      <SprintBreakdown
        sprints={sprints}
        expandedSprints={expandedSprints}
        expandedFeatures={expandedFeatures}
        toggleSprintExpansion={toggleSprintExpansion}
        toggleFeatureExpansion={toggleFeatureExpansion}
        autoAssignTask={id => console.log('Auto-assign', id)}
        handleTaskEdit={handleTaskEdit}
        getTasksBySprint={id => getTasksBySprint(id)}
        getSprintStatusColor={getSprintStatusColor}
        getPriorityColor={getPriorityColor}
        getStatusIcon={getStatusIcon}
        getTicketNumber={getTicketNumber}
      />

      <EditTaskModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedTask(null);
        }}
        task={selectedTask}
        mode="edit"
        onSave={handleTaskSave}
        onDelete={handleTaskDelete}
        selectedProject={{
          id: 'project-1',
          name: 'Current Project',
          color: 'bg-blue-500',
        }}
      />
    </div>
  );
};

export default Tasks;
