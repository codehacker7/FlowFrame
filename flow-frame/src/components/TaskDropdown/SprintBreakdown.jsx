import SprintCard from "./SprintCard";

export default function SprintBreakdown({ sprints, expandedSprints, expandedFeatures, toggleSprintExpansion, toggleFeatureExpansion, autoAssignTask, handleTaskEdit, getTasksBySprint, getSprintStatusColor, getPriorityColor, getStatusIcon, getTicketNumber }) {
  return (
    <div className="space-y-6">
      {sprints.map((sprint) => (
        <SprintCard
          key={sprint.id}
          sprint={sprint}
          expanded={expandedSprints.has(sprint.id)}
          expandedFeatures={expandedFeatures}
          onToggle={() => toggleSprintExpansion(sprint.id)}
          toggleFeatureExpansion={toggleFeatureExpansion}
          autoAssignTask={autoAssignTask}
          handleTaskEdit={handleTaskEdit}
          getTasksBySprint={getTasksBySprint}
          getSprintStatusColor={getSprintStatusColor}
          getPriorityColor={getPriorityColor}
          getStatusIcon={getStatusIcon}
          getTicketNumber={getTicketNumber}
        />
      ))}
    </div>
  );
}
