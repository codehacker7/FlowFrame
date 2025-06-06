// NOTE: This file is a direct refactor from TypeScript to JavaScript.
// All types, interfaces, and annotations have been removed.

import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Users, Calendar, ArrowRight, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import SprintBreakdown from '../components/Sprint/SprintBreakdown';
import EditTaskModal from '../components/Task/EditTaskModal';
import {
  mockSprints,
  mockFeatures,
  mockDevelopers,
  getFeaturesBySprint,
  getSprintStatusColor,
  getPriorityColor,
  getTicketNumber,
} from '../data/mockData';

const Tasks = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [features, setFeatures] = useState(mockFeatures);
  const [expandedFeatures, setExpandedFeatures] = useState(new Set(['1']));
  const [expandedSprints, setExpandedSprints] = useState(new Set(['sprint-1']));
  const [isFeatureModalOpen, setIsFeatureModalOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [selectedFeature, setSelectedFeature] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [selectedParentFeature, setSelectedParentFeature] = useState(null);
  const [selectedApprovals, setSelectedApprovals] = useState(new Set());
  const { toast } = useToast();

  const epicData = location.state;

  useEffect(() => {
    if (epicData) {
      toast({
        title: "Epic processed successfully!",
        description: `Generated ${features.length} main features with ${features.reduce((acc, feature) => acc + (feature.tasks?.length || 0), 0)} tasks from your epic description.`
      });
    }
  }, [epicData]);

  const toggleFeatureExpansion = (featureId) => {
    const updated = new Set(expandedFeatures);
    updated.has(featureId) ? updated.delete(featureId) : updated.add(featureId);
    setExpandedFeatures(updated);
  };

  const toggleSprintExpansion = (sprintId) => {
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

  const autoAssignTask = (taskId) => {
    const dev = mockDevelopers.reduce((a, b) => (a.currentWorkload < b.currentWorkload ? a : b));
    toast({
      title: "Task auto-assigned",
      description: `Task assigned to ${dev.name} based on current workload and skills.`
    });
  };

  const handleFeatureEdit = (feature) => {
    setSelectedFeature(feature);
    setIsFeatureModalOpen(true);
  };

  const handleTaskEdit = (task) => {
    setSelectedTask(task);
    const parent = features.find(f => f.id === task.parentFeatureId);
    setSelectedParentFeature(parent || null);
    setIsTaskModalOpen(true);
  };

  const handleFeatureSave = (updated) => {
    setFeatures(prev => prev.map(f => f.id === updated.id ? updated : f));
    setIsFeatureModalOpen(false);
    setSelectedFeature(null);
    toast({ title: "Feature updated", description: `"${updated.title}" has been updated.` });
  };

  const handleTaskSave = (updated) => {
    setFeatures(prev => prev.map(f => ({
      ...f,
      tasks: f.tasks?.map(t => t.id === updated.id ? updated : t)
    })));
    setIsTaskModalOpen(false);
    setSelectedTask(null);
    setSelectedParentFeature(null);
    toast({ title: "Task updated", description: `"${updated.title}" has been updated.` });
  };

  const handleFeatureDelete = (id) => {
    const deleted = features.find(f => f.id === id);
    setFeatures(prev => prev.filter(f => f.id !== id));
    setIsFeatureModalOpen(false);
    setSelectedFeature(null);
    toast({ title: "Feature deleted", description: `"${deleted?.title}" has been deleted.`, variant: "destructive" });
  };

  const handleTaskDelete = (id) => {
    const task = features.flatMap(f => f.tasks || []).find(t => t.id === id);
    setFeatures(prev => prev.map(f => ({
      ...f,
      tasks: f.tasks?.filter(t => t.id !== id)
    })));
    setIsTaskModalOpen(false);
    setSelectedTask(null);
    setSelectedParentFeature(null);
    toast({ title: "Task deleted", description: `"${task?.title}" has been deleted.`, variant: "destructive" });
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
        if (parent && !parent.tasks?.some(t => t.id !== id && newSelected.has(t.id))) {
          newSelected.delete(parent.id);
        }
      }
    }
    setSelectedApprovals(newSelected);
  };

  const handleApproveAll = () => {
    const allIds = features.flatMap(f => [f.id, ...(f.tasks?.map(t => t.id) || [])]);
    setSelectedApprovals(new Set(allIds));
    setFeatures(prev => prev.map(f => ({
      ...f,
      isApproved: true,
      tasks: f.tasks?.map(t => ({ ...t, isApproved: true }))
    })));
    toast({ title: "All features approved", description: "All features and tasks approved." });
  };

  const handleApproveSelected = () => {
    if (!selectedApprovals.size) {
      toast({ title: "No items selected", description: "Select items to approve.", variant: "destructive" });
      return;
    }
    setFeatures(prev => prev.map(f => {
      const isSelected = selectedApprovals.has(f.id);
      return {
        ...f,
        isApproved: isSelected || f.isApproved,
        tasks: f.tasks?.map(t => ({
          ...t,
          isApproved: selectedApprovals.has(t.id) || isSelected || t.isApproved
        }))
      };
    }));
    toast({ title: "Selected items approved", description: `${selectedApprovals.size} items approved.` });
    setSelectedApprovals(new Set());
  };

  if (!epicData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Users size={28} className="text-white" />
          </div>
          <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--color-text)' }}>No Features Yet</h2>
          <p className="mb-6 leading-relaxed" style={{ color: 'var(--color-textSecondary)' }}>
            Start by creating an epic from the home page.
          </p>
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg font-medium shadow-lg hover:shadow-xl transition-all duration-200"
            style={{ backgroundColor: 'var(--color-primary)', color: 'white' }}>
            Create Epic <ArrowRight size={18} />
          </button>
        </div>
      </div>
    );
  }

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
          isFeatureModalOpen={isFeatureModalOpen}
          isTaskModalOpen={isTaskModalOpen}
          selectedFeature={selectedFeature}
          selectedTask={selectedTask}
          selectedParentFeature={selectedParentFeature}
          onCloseFeatureModal={() => {
            setIsFeatureModalOpen(false);
            setSelectedFeature(null);
          }}
          onCloseTaskModal={() => {
            setIsTaskModalOpen(false);
            setSelectedTask(null);
            setSelectedParentFeature(null);
          }}
          onFeatureSave={handleFeatureSave}
          onTaskSave={handleTaskSave}
          onFeatureDelete={handleFeatureDelete}
          onTaskDelete={handleTaskDelete}
        />
      </div>
    </div>
  );
};

export default Tasks;