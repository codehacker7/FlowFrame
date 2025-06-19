import React, { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import SprintBreakdown from '@/components/TaskDropdown/SprintBreakdown';
import EditTaskModal from '../components/TaskDropdown/EditTaskModal';
import { useDispatch, useSelector } from 'react-redux';
import {
  mockDevelopers,
  getPriorityColor,
  getTicketNumber,
  mockProjectData,
} from '../data/staticData';

const Tasks = () => {
  const [generatedProjectData, setGeneratedProjectData] =
    useState(mockProjectData);

  // const dispatch = useDispatch();
  const {sprints, features, tasks} = useSelector(state => state.aiEpic.data);

  const [sprints2, setSprints] = useState(generatedProjectData.sprints);
  const [features2, setFeatures] = useState(generatedProjectData.features);
  const [tasks2, setTasks] = useState(generatedProjectData.sprints);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFeatureModal, setIsFeatureModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [expandedFeatures, setExpandedFeatures] = useState(
    new Set(Object.keys(features))
  );
  const [expandedSprints, setExpandedSprints] = useState(
    new Set(Object.keys(sprints))
  );
  const [selectedParentFeature, setSelectedParentFeature] = useState(null);
  const [selectedApprovals, setSelectedApprovals] = useState(new Set());
  const { toast } = useToast();

  const toggleFeatureExpansion = featureId => {
    const updated = new Set(expandedFeatures);
    updated.has(featureId) ? updated.delete(featureId) : updated.add(featureId);
    setExpandedFeatures(updated);
  };

  const toggleSprintExpansion = sprintId => {
    console.log(sprintId);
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

  const handleFeatureEdit = feature => {
    setSelectedItem(feature);
    setIsFeatureModal(true);
    setIsModalOpen(true);
  };

  const handleTaskEdit = task => {
    setSelectedItem(task);
    setIsFeatureModal(false);
    setIsModalOpen(true);
  };

  const handleItemSave = (updateItemId, updatedItem) => {
    if (isFeatureModal) {
      const updatedFeature = updatedItem;
      setFeatures(prevFeatures => {
        return { ...prevFeatures, [updateItemId]: { ...updatedItem } };
      });
      // dispatch(updateFeature(updateItemId, updatedItem))
      toast({
        title: 'Feature updated',
        description: `Feature "${updatedFeature.title}" has been updated successfully.`,
      });
    } else {
      const updatedTask = updatedItem;
      setTasks(prevFeatures => {
        return { ...prevFeatures, updatedItemId: { ...updatedItem } };
      });

      // dispatch(updateTask(updateItemId, updatedItem))
      toast({
        title: 'Task updated',
        description: `Task "${updatedTask.title}" has been updated successfully.`,
      });
    }

    setIsModalOpen(false);
    setSelectedItem(null);
    setSelectedParentFeature(null);
  };

  const handleItemDelete = itemId => {
    if (isFeatureModal) {
      const tasksInFeature = features[itemId].taskIds;
      setTasks(prevTasks => {
        const updatedTasks = { ...prevTasks };
        tasksInFeature.forEach(taskId => {
          delete updatedTasks[taskId];
        });
        return updatedTasks;
      });
      setFeatures(prevFeatures => {
        const updatedFeatures = { ...prevFeatures };
        delete updatedFeatures[itemId];
        return updatedFeatures;
      });
      toast({
        title: 'Feature deleted',
        description: `Feature "${featureToDelete?.title}" has been deleted.`,
        variant: 'destructive',
      });
    } else {
      setTasks(prevTasks => {
        const updatedTasks = { ...prevTasks };
        delete updatedTasks[itemId];
        return updatedTasks;
      });
      toast({
        title: 'Task deleted',
        description: `Task "${task?.title}" has been deleted.`,
        variant: 'destructive',
      });
    }

    setIsModalOpen(false);
    setSelectedItem(null);
    setSelectedParentFeature(null);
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
    // setFeatures(prev =>
    //   prev.map(f => {
    //     const isSelected = selectedApprovals.has(f.id);
    //     return {
    //       ...f,
    //       isApproved: isSelected || f.isApproved,
    //       tasks: f.tasks?.map(t => ({
    //         ...t,
    //         isApproved:
    //           selectedApprovals.has(t.id) || isSelected || t.isApproved,
    //       })),
    //     };
    //   })
    // );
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
              getTicketNumber={getTicketNumber}
              getPriorityColor={getPriorityColor}
            />

            {/* <EditTaskModal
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
            /> */}
          </>
        )}
      </div>
    </div>
  );
};

export default Tasks;
