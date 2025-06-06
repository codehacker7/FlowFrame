import React from 'react';
import { cn } from '@/lib/utils';
import {
  ChevronDown,
  ChevronRight,
  Clock,
  Edit3,
  MoreHorizontal,
} from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import TaskCard from './TaskCard';

const FeatureCard = ({
  feature,
  expandedFeatures,
  selectedApprovals,
  onToggleExpansion,
  onApprovalChange,
  onFeatureEdit,
  onTaskEdit,
  onAutoAssignTask,
  getTicketNumber,
  getPriorityColor,
}) => {
  return (
    <div className="space-y-3">
      <div
        className={cn(
          'p-6 rounded-xl border-l-4 border border-border shadow-sm hover:shadow-md transition-all duration-200',
          getPriorityColor(feature.priority)
        )}
        style={{
          backgroundColor: 'var(--color-background)',
          borderColor: 'var(--color-border)',
        }}
      >
        <div className="flex items-start gap-4">
          <div className="mt-1">
            <Checkbox
              checked={selectedApprovals.has(feature.id) || feature.isApproved}
              onCheckedChange={checked => onApprovalChange(feature.id, checked)}
              disabled={feature.isApproved}
            />
          </div>

          <button
            onClick={() => onToggleExpansion(feature.id)}
            className="mt-1 hover:bg-gray-100 rounded-lg p-2 transition-colors"
          >
            {expandedFeatures.has(feature.id) ? (
              <ChevronDown size={18} />
            ) : (
              <ChevronRight size={18} />
            )}
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h4
                    className="text-lg font-semibold"
                    style={{ color: 'var(--color-text)' }}
                  >
                    {feature.title}
                  </h4>
                  <span
                    className="px-2 py-1 rounded-md text-xs font-mono bg-primary/10"
                    style={{ color: 'var(--color-primary)' }}
                  >
                    {getTicketNumber(feature.id)}
                  </span>
                  {feature.isApproved && (
                    <span className="px-2 py-1 rounded-md text-xs font-medium bg-green-100 text-green-800">
                      APPROVED
                    </span>
                  )}
                </div>
                {feature.description && (
                  <p
                    className="text-base mb-4 leading-relaxed"
                    style={{ color: 'var(--color-textSecondary)' }}
                  >
                    {feature.description}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-4">
                  <span className="flex items-center gap-1 text-sm">
                    <Clock size={14} />
                    <span style={{ color: 'var(--color-text)' }}>
                      {feature.estimatedHours}h estimated
                    </span>
                  </span>
                  {feature.assignee && (
                    <span
                      className="text-sm font-medium"
                      style={{ color: 'var(--color-primary)' }}
                    >
                      Assigned to {feature.assignee}
                    </span>
                  )}
                  <span
                    className={cn(
                      'px-3 py-1 rounded-full text-xs font-medium',
                      feature.priority === 'high'
                        ? 'bg-red-100 text-red-800'
                        : feature.priority === 'medium'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-green-100 text-green-800'
                    )}
                  >
                    {feature.priority.toUpperCase()}
                  </span>
                  {feature.tasks && feature.tasks.length > 0 && (
                    <span
                      className="text-sm"
                      style={{ color: 'var(--color-textSecondary)' }}
                    >
                      {feature.tasks.filter(t => t.status === 'done').length}/
                      {feature.tasks.length} tasks completed
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => onFeatureEdit(feature)}
                  className="p-2 hover:bg-primary/10 rounded-lg transition-colors"
                  title="Edit feature"
                >
                  <Edit3 size={16} style={{ color: 'var(--color-primary)' }} />
                </button>

                <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <MoreHorizontal size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {expandedFeatures.has(feature.id) && feature.tasks && (
        <div className="ml-12 space-y-3">
          {feature.tasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              selectedApprovals={selectedApprovals}
              onApprovalChange={onApprovalChange}
              onTaskEdit={onTaskEdit}
              onAutoAssignTask={onAutoAssignTask}
              getTicketNumber={getTicketNumber}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default FeatureCard;
