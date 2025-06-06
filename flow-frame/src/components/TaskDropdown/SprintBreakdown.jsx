import React from 'react';
import SprintBreakdownHeader from './SprintBreakdownHeader';
import SprintCard from './SprintCard';

const SprintBreakdown = ({
  sprints,
  features,
  expandedSprints,
  expandedFeatures,
  selectedApprovals,
  onToggleSprintExpansion,
  onToggleFeatureExpansion,
  onApprovalChange,
  onFeatureEdit,
  onTaskEdit,
  onAutoAssignTask,
  onExpandAll,
  onCollapseAll,
  onApproveSelected,
  onApproveAll,
  getFeaturesBySprint,
  getTicketNumber,
  getPriorityColor,
  getSprintStatusColor,
}) => {
  return (
    <>
      <SprintBreakdownHeader
        selectedApprovals={selectedApprovals}
        onExpandAll={onExpandAll}
        onCollapseAll={onCollapseAll}
        onApproveSelected={onApproveSelected}
        onApproveAll={onApproveAll}
      />

      {/* Sprint List */}
      <div className="space-y-6">
        {sprints.map((sprint) => {
          const sprintFeatures = getFeaturesBySprint(sprint.id);

          return (
            <SprintCard
              key={sprint.id}
              sprint={sprint}
              sprintFeatures={sprintFeatures}
              expandedSprints={expandedSprints}
              expandedFeatures={expandedFeatures}
              selectedApprovals={selectedApprovals}
              onToggleSprintExpansion={onToggleSprintExpansion}
              onToggleFeatureExpansion={onToggleFeatureExpansion}
              onApprovalChange={onApprovalChange}
              onFeatureEdit={onFeatureEdit}
              onTaskEdit={onTaskEdit}
              onAutoAssignTask={onAutoAssignTask}
              getTicketNumber={getTicketNumber}
              getPriorityColor={getPriorityColor}
              getSprintStatusColor={getSprintStatusColor}
            />
          );
        })}
      </div>
    </>
  );
};

export default SprintBreakdown;
