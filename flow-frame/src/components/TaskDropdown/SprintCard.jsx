import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../ui/collapsible";
import { ChevronDown, ChevronRight, Clock } from "lucide-react";
import TaskCard from "./TaskCard";
import FeatureCard from "./FeatureCard";

export default function SprintCard({
  sprint, expanded, onToggle, expandedFeatures,
  toggleFeatureExpansion, autoAssignTask, handleTaskEdit,
  getTasksBySprint, getPriorityColor,
  getStatusIcon, getTicketNumber
  
}) {
  const sprintTasks = getTasksBySprint(sprint.id);
  const totalHours = sprintTasks.reduce((acc, task) =>
    acc + task.estimatedHours + (task.subtasks?.reduce((subAcc, sub) => subAcc + (sub.estimatedHours || 0), 0) || 0)
  , 0);

  return (
    <Collapsible open={expanded} onOpenChange={onToggle}>
      <div className="rounded-xl border" style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
        <CollapsibleTrigger asChild>
          <div className="p-6 cursor-pointer hover:bg-gray-50/50 border-b transition-colors flex justify-between items-center">
            <div className="flex items-center gap-4">
              {expanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
              <div>
                <h3 className="text-lg font-semibold mb-1" style={{ color: 'var(--color-text)' }}>{sprint.name}</h3>
                <div className="flex gap-4 text-sm" style={{ color: 'var(--color-textSecondary)' }}>
                  <span>{sprint.startDate} - {sprint.endDate}</span>
                  <span className="flex items-center gap-1">
                    <Clock size={12} /> {totalHours}h total
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>{sprintTasks.length} tasks</span>
              <div className="w-3 h-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full"></div>
            </div>
          </div>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <div className="p-6 space-y-4">
            {sprintTasks.map(feature => (
              <FeatureCard
                key={feature.id}
                feature={feature}
                expandedFeatures={expandedFeatures}
                toggleFeatureExpansion={toggleFeatureExpansion}
                autoAssignTask={autoAssignTask}
                handleTaskEdit={handleTaskEdit} 
                getPriorityColor={getPriorityColor}
                getStatusIcon={getStatusIcon}
                getTicketNumber={getTicketNumber}
              />
            ))}
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}
