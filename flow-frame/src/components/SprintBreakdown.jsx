import SprintCard from "./SprintCard";

export default function SprintBreakdown({ sprints, expandedSprints, expandedTasks, toggleSprintExpansion, toggleTaskExpansion, autoAssignTask, handleTaskEdit, getTasksBySprint, getSprintStatusColor, getPriorityColor, getStatusIcon, getTicketNumber }) {
  return (
    <div className="space-y-6">
      {sprints.map((sprint) => (
        <SprintCard
          key={sprint.id}
          sprint={sprint}
          expanded={expandedSprints.has(sprint.id)}
          expandedTasks={expandedTasks}
          onToggle={() => toggleSprintExpansion(sprint.id)}
          toggleTaskExpansion={toggleTaskExpansion}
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
