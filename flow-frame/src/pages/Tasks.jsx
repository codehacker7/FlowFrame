// NOTE: This file is a direct refactor from TypeScript to JavaScript.
// All types, interfaces, and annotations have been removed.

import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Users, Calendar, ArrowRight, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import SprintBreakdown from '@/components/TaskDropdown/SprintBreakdown';
import EditTaskModal from '../components/TaskDropdown/EditTaskModal';
import {
  mockSprints,
  mockFeatures,
  mockDevelopers,
  getFeaturesBySprint,
  getSprintStatusColor,
  getPriorityColor,
  getTicketNumber,
} from '../data/staticData';

const Tasks = () => {

  const [features, setFeatures] = useState(mockFeatures);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFeatureModal, setIsFeatureModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [expandedFeatures, setExpandedFeatures] = useState(new Set(['1']));
  const [expandedSprints, setExpandedSprints] = useState(new Set(['sprint-1']));
  const [selectedParentFeature, setSelectedParentFeature] = useState(null);
  const [selectedApprovals, setSelectedApprovals] = useState(new Set());
  const { toast } = useToast();





  const toggleFeatureExpansion = featureId => {
    const updated = new Set(expandedFeatures);
    updated.has(featureId) ? updated.delete(featureId) : updated.add(featureId);
    setExpandedFeatures(updated);
  };

  const toggleSprintExpansion = sprintId => {
    const updated = new Set(expandedSprints);
    updated.has(sprintId) ? updated.delete(sprintId) : updated.add(sprintId);
    setExpandedSprints(updated);
  };

  const collapseAll = () => {
    setExpandedFeatures(new Set());
    setExpandedSprints(new Set());
  };

  const expandAll = () => {
    setExpandedFeatures(new Set(features.map(f => f.id)));
    setExpandedSprints(new Set(mockSprints.map(s => s.id)));
  };

  const autoAssignTask = taskId => {
    const dev = mockDevelopers.reduce((a, b) =>
      a.currentWorkload < b.currentWorkload ? a : b
    );
    toast({
      title: 'Task auto-assigned',
      description: `Task assigned to ${dev.name} based on current workload and skills.`,
    });
  };

  const handleFeatureEdit = (feature) => {
    setSelectedItem(feature);
    setIsFeatureModal(true);
    setIsModalOpen(true);
  };

  const handleTaskEdit = (task) => {
    setSelectedItem(task);
    setIsFeatureModal(false);
    const parentFeature = features.find(f => f.id === task.parentFeatureId);
    setSelectedParentFeature(parentFeature || null);
    setIsModalOpen(true);
  };

  const handleItemSave = (updatedItem) => {
    if (isFeatureModal) {
      const updatedFeature = updatedItem;
      setFeatures(prevFeatures => 
        prevFeatures.map(feature => 
          feature.id === updatedFeature.id ? updatedFeature : feature
        )
      );
      toast({
        title: "Feature updated",
        description: `Feature "${updatedFeature.title}" has been updated successfully.`,
      });
    } else {
      const updatedTask = updatedItem;
      setFeatures(prevFeatures => 
        prevFeatures.map(feature => 
          feature.tasks ? {
            ...feature,
            tasks: feature.tasks.map(task => 
              task.id === updatedTask.id ? updatedTask : task
            )
          } : feature
        )
      );
      toast({
        title: "Task updated",
        description: `Task "${updatedTask.title}" has been updated successfully.`,
      });
    }
    
    setIsModalOpen(false);
    setSelectedItem(null);
    setSelectedParentFeature(null);
  };

  const handleItemDelete = (itemId) => {
    if (isFeatureModal) {
      const featureToDelete = features.find(f => f.id === itemId);
      setFeatures(prevFeatures => 
        prevFeatures.filter(feature => feature.id !== itemId)
      );
      toast({
        title: "Feature deleted",
        description: `Feature "${featureToDelete?.title}" has been deleted.`,
        variant: "destructive",
      });
    } else {
      const task = features.flatMap(f => f.tasks || []).find(t => t.id === itemId);
      setFeatures(prevFeatures => 
        prevFeatures.map(feature => ({
          ...feature,
          tasks: feature.tasks?.filter(task => task.id !== itemId)
        }))
      );
      toast({
        title: "Task deleted",
        description: `Task "${task?.title}" has been deleted.`,
        variant: "destructive",
      });
    }
    
    setIsModalOpen(false);
    setSelectedItem(null);
    setSelectedParentFeature(null);
  };

  const handleApprovalChange = (id, checked) => {
    const feature = features.find(f => f.id === id);
    const task = features.flatMap(f => f.tasks || []).find(t => t.id === id);
    const newSelected = new Set(selectedApprovals);

    if (checked) {
      newSelected.add(id);
      if (feature) feature.tasks?.forEach(t => newSelected.add(t.id));
      if (task) {
        const parent = features.find(f => f.tasks?.some(t => t.id === id));
        if (parent) newSelected.add(parent.id);
      }
    } else {
      newSelected.delete(id);
      if (feature) feature.tasks?.forEach(t => newSelected.delete(t.id));
      if (task) {
        const parent = features.find(f => f.tasks?.some(t => t.id === id));
        if (
          parent &&
          !parent.tasks?.some(t => t.id !== id && newSelected.has(t.id))
        ) {
          newSelected.delete(parent.id);
        }
      }
    }
    setSelectedApprovals(newSelected);
  };

  const handleApproveAll = () => {
    const allIds = features.flatMap(f => [
      f.id,
      ...(f.tasks?.map(t => t.id) || []),
    ]);
    setSelectedApprovals(new Set(allIds));
    setFeatures(prev =>
      prev.map(f => ({
        ...f,
        isApproved: true,
        tasks: f.tasks?.map(t => ({ ...t, isApproved: true })),
      }))
    );
    toast({
      title: 'All features approved',
      description: 'All features and tasks approved.',
    });
  };

  const handleApproveSelected = () => {
    if (!selectedApprovals.size) {
      toast({
        title: 'No items selected',
        description: 'Select items to approve.',
        variant: 'destructive',
      });
      return;
    }
    setFeatures(prev =>
      prev.map(f => {
        const isSelected = selectedApprovals.has(f.id);
        return {
          ...f,
          isApproved: isSelected || f.isApproved,
          tasks: f.tasks?.map(t => ({
            ...t,
            isApproved:
              selectedApprovals.has(t.id) || isSelected || t.isApproved,
          })),
        };
      })
    );
    toast({
      title: 'Selected items approved',
      description: `${selectedApprovals.size} items approved.`,
    });
    setSelectedApprovals(new Set());
  };



  return (
    <div className="min-h-screen">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <SprintBreakdown
          sprints={mockSprints}
          features={features}
          expandedSprints={expandedSprints}
          expandedFeatures={expandedFeatures}
          selectedApprovals={selectedApprovals}
          onToggleSprintExpansion={toggleSprintExpansion}
          onToggleFeatureExpansion={toggleFeatureExpansion}
          onApprovalChange={handleApprovalChange}
          onFeatureEdit={handleFeatureEdit}
          onTaskEdit={handleTaskEdit}
          onAutoAssignTask={autoAssignTask}
          onExpandAll={expandAll}
          onCollapseAll={collapseAll}
          onApproveSelected={handleApproveSelected}
          onApproveAll={handleApproveAll}
          getFeaturesBySprint={getFeaturesBySprint}
          getTicketNumber={getTicketNumber}
          getPriorityColor={getPriorityColor}
          getSprintStatusColor={getSprintStatusColor}
        />

        <EditTaskModal
          isOpen={isModalOpen}
          item={selectedItem}
          isFeatureModal={isFeatureModal}
          mode="edit"
          onClose={() => {
            setIsModalOpen(false);
            setSelectedItem(null);
            setSelectedParentFeature(null);
          }}
          onSave={handleItemSave}
          onDelete={handleItemDelete}
          selectedProject={{
            id: 'project-1',
            name: 'Current Project',
            color: 'bg-blue-500',
          }}
          parentFeature={selectedParentFeature}
        />
      </div>
    </div>
  );
};

export default Tasks;
