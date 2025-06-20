import React, { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import SprintBreakdown from '@/components/TaskDropdown/SprintBreakdown';
import { useSelector } from 'react-redux';
import {
  mockDevelopers,
  getPriorityColor,
  getTicketNumber,
} from '../data/staticData';
import { Portal } from '@radix-ui/react-portal';

const Tasks = () => {
  const { sprints, features, tasks } = useSelector(state => state.aiEpic.data);

  const [expandedFeatures, setExpandedFeatures] = useState(
    new Set(Object.keys(features))
  );
  const [expandedSprints, setExpandedSprints] = useState(
    new Set(Object.keys(sprints))
  );

  const [ModalComponent, setModalComponent] = useState(null);
  const [modalProps, setModalProps] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openModal = (Component, props = {}) => {
    setModalComponent(() => Component);
    setModalProps(props);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setModalComponent(null);
    setModalProps({});
  };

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
    setExpandedFeatures(new Set(Object.keys(features)));
    setExpandedSprints(new Set(Object.keys(sprints)));
  };

  const autoAssignTask = () => {
    const dev = mockDevelopers.reduce((a, b) =>
      a.currentWorkload < b.currentWorkload ? a : b
    );
    toast({
      title: 'Task auto-assigned',
      description: `Task assigned to ${dev.name} based on current workload and skills.`,
    });
  };

  const handleApprovalChange = (id, checked) => {
    const feature = features[id];

    const newSelected = new Set(selectedApprovals);
    if (checked) {
      newSelected.add(id);
      if (feature) feature.taskIds?.forEach(taskId => newSelected.add(taskId));
    } else {
      newSelected.delete(id);
      if (feature)
        feature.taskIds?.forEach(taskId => newSelected.delete(taskId));
    }
    setSelectedApprovals(newSelected);
  };

  const handleApproveAll = () => {
    const newSelected = new Set(selectedApprovals);
    Object.keys(features).forEach(id => newSelected.add(id));

    Object.values(features).forEach(feature =>
      feature.taskIds?.forEach(taskId => newSelected.add(taskId))
    );
    setSelectedApprovals(newSelected);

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

    toast({
      title: 'Selected items approved',
      description: `${selectedApprovals.size} items approved.`,
    });
    setSelectedApprovals(new Set());
  };

  return (
    <div className="min-h-screen">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {sprints && features && tasks && (
          <>
            <SprintBreakdown
              expandedSprints={expandedSprints}
              expandedFeatures={expandedFeatures}
              openModal={openModal}
              selectedApprovals={selectedApprovals}
              onToggleSprintExpansion={toggleSprintExpansion}
              onToggleFeatureExpansion={toggleFeatureExpansion}
              onApprovalChange={handleApprovalChange}
              onAutoAssignTask={autoAssignTask}
              onExpandAll={expandAll}
              onCollapseAll={collapseAll}
              onApproveSelected={handleApproveSelected}
              onApproveAll={handleApproveAll}
              getTicketNumber={getTicketNumber}
              getPriorityColor={getPriorityColor}
            />

            {isModalOpen && ModalComponent && (
              <Portal>
                <ModalComponent
                  {...modalProps}
                  isOpen={isModalOpen}
                  onClose={closeModal}
                />
              </Portal>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Tasks;
