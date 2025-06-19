import React from 'react';
import SprintBreakdownHeader from './SprintBreakdownHeader';
import SprintCard from './SprintCard';
import { useSelector } from 'react-redux';

const SprintBreakdown = ({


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
  getTicketNumber,
  getPriorityColor,
}) => {
  const { sprints } = useSelector(state => state.aiEpic.data);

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
        {Object.values(sprints).map(sprint => {
          return (
            <SprintCard
              key={sprint.id}
              sprintId={sprint.id}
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
            />
          );
        })}
      </div>
    </>
  );
};

export default SprintBreakdown;
