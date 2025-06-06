import React from 'react';
import { cn } from '@/lib/utils';
import { ChevronDown, ChevronRight, Clock } from 'lucide-react';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import TasksFeatureCard from '../Feature/TasksFeatureCard';

const SprintCard = ({
  sprint,
  sprintFeatures,
  expandedSprints,
  expandedFeatures,
  selectedApprovals,
  onToggleSprintExpansion,
  onToggleFeatureExpansion,
  onApprovalChange,
  onFeatureEdit,
  onTaskEdit,
  onAutoAssignTask,
  getTicketNumber,
  getPriorityColor,
  getSprintStatusColor,
}) => {
  const totalHours = sprintFeatures.reduce((acc, feature) =>
    acc +
    feature.estimatedHours +
    (feature.tasks?.reduce((taskAcc, task) =>
      taskAcc + (task.estimatedHours || 0), 0) || 0), 0
  );

  return (
    <Collapsible
      open={expandedSprints.has(sprint.id)}
      onOpenChange={() => onToggleSprintExpansion(sprint.id)}
    >
      <div className="rounded-xl border border-border"
           style={{
             backgroundColor: 'var(--color-surface)',
             borderColor: 'var(--color-border)',
           }}>
            
        <CollapsibleTrigger asChild>
          <div className="p-6 cursor-pointer hover:bg-gray-50/50 transition-colors border-b border-border">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                {expandedSprints.has(sprint.id) ?
                  <ChevronDown size={20} /> :
                  <ChevronRight size={20} />
                }
                <div>
                  <h3 className="text-lg font-semibold mb-1" style={{ color: 'var(--color-text)' }}>
                    {sprint.name}
                  </h3>
                  <div className="flex items-center gap-4 text-sm" style={{ color: 'var(--color-textSecondary)' }}>
                    <span>
                      {new Date(sprint.startDate).toLocaleDateString()} - {new Date(sprint.endDate).toLocaleDateString()}
                    </span>
                    <span className={cn('px-2 py-1 rounded-full text-xs font-medium', getSprintStatusColor(sprint.status))}>
                      {sprint.status.toUpperCase()}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={12} />
                      {totalHours}h total
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
                  {sprintFeatures.length} features
                </span>
                <div className="w-3 h-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full"></div>
              </div>
            </div>
          </div>
        </CollapsibleTrigger>


        <CollapsibleContent>
          <div className="p-6 pt-0 space-y-4">
            {sprintFeatures.map((feature) => (
              <TasksFeatureCard
                key={feature.id}
                feature={feature}
                expandedFeatures={expandedFeatures}
                selectedApprovals={selectedApprovals}
                onToggleExpansion={onToggleFeatureExpansion}
                onApprovalChange={onApprovalChange}
                onFeatureEdit={onFeatureEdit}
                onTaskEdit={onTaskEdit}
                onAutoAssignTask={onAutoAssignTask}
                getTicketNumber={getTicketNumber}
                getPriorityColor={getPriorityColor}
              />
            ))}
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
};

export default SprintCard;
