import React from 'react'
import SprintBreakdownHeader from '../components/TaskDropdown/SprintBreakdownHeader'



import SprintBreakdown from '../components/TaskDropdown/SprintBreakdown';
import { useState } from "react";
import {
  sprints,
  features,
  getTasksBySprint,
  getSprintStatusColor,
  getPriorityColor,
  getStatusIcon,
  getTicketNumber,
} from '../data/staticData';

const Tasks = () => {
  const [expandedSprints, setExpandedSprints] = useState(new Set());
  const [expandedTasks, setExpandedTasks] = useState(new Set());

  const toggleSprintExpansion = (id) => {
    setExpandedSprints((prev) => {
      const newSet = new Set(prev);
      newSet.has(id) ? newSet.delete(id) : newSet.add(id);
      return newSet;
    });
  };

  const toggleTaskExpansion = (id) => {
    setExpandedTasks((prev) => {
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
        expandedTasks={expandedTasks}
        toggleSprintExpansion={toggleSprintExpansion}
        toggleTaskExpansion={toggleTaskExpansion}
        autoAssignTask={(id) => console.log('Auto-assign', id)}
        handleTaskEdit={(task) => console.log('Edit task', task)}
        getTasksBySprint={(id) => getTasksBySprint(id, features)}
        getSprintStatusColor={getSprintStatusColor}
        getPriorityColor={getPriorityColor}
        getStatusIcon={getStatusIcon}
        getTicketNumber={getTicketNumber}
      />
    </div>
  )
}

export default Tasks