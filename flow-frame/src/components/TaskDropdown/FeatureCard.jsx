import { ChevronDown, ChevronRight, Clock, Edit3, MoreHorizontal, UserPlus } from "lucide-react";
import {cn} from "../../lib/utils";
import TaskCard from "./TaskCard";

export default function FeatureCard({ feature, expandedFeatures, toggleFeatureExpansion, autoAssignTask, handleTaskEdit, getPriorityColor, getStatusIcon, getTicketNumber }) {
  console.log(feature)
  return (
    <div className="space-y-3">
      <div className={cn("p-6 rounded-xl border-l-4 border shadow-sm hover:shadow-md transition-all", getPriorityColor(feature.priority))} style={{ backgroundColor: 'var(--color-background)', borderColor: 'var(--color-border)' }}>
        <div className="flex gap-4">
          <button onClick={() => toggleFeatureExpansion(feature.id)} className="mt-1 hover:bg-gray-100 p-2 rounded-lg">
            {expandedFeatures.has(feature.id) ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
          </button>
          <div className="mt-1">{getStatusIcon(feature.status)}</div>
          <div className="flex-1">
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1">
                <div className="flex gap-3 mb-2">
                  <h4 className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>{feature.title}</h4>
                  <span className="px-2 py-1 rounded-md text-xs font-mono bg-primary/10" style={{ color: 'var(--color-primary)' }}>
                    {getTicketNumber(feature.id)}
                  </span>
                </div>
                {feature.description && <p className="text-base mb-4" style={{ color: 'var(--color-textSecondary)' }}>{feature.description}</p>}
                <div className="flex flex-wrap gap-4 text-sm">
                  <span className="flex items-center gap-1">
                    <Clock size={14} />
                    <span style={{ color: 'var(--color-text)' }}>{feature.estimatedHours}h estimated</span>
                  </span>
                  {feature.assignee && <span className="font-medium" style={{ color: 'var(--color-primary)' }}>Assigned to {feature.assignee}</span>}
                  <span className={cn("px-3 py-1 rounded-full text-xs font-medium",
                    feature.priority === "high" ? "bg-red-100 text-red-800" :
                    feature.priority === "medium" ? "bg-yellow-100 text-yellow-800" :
                    "bg-green-100 text-green-800")}>
                    {feature.priority.toUpperCase()}
                  </span>
                  {feature.tasks?.length > 0 && (
                    <span style={{ color: 'var(--color-textSecondary)' }}>
                      {feature.tasks.filter(st => st.status === 'done').length}/{feature.tasks.length} tasks completed
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => handleTaskEdit(feature)} className="p-2 hover:bg-primary/10 rounded-lg" title="Edit feature">
                  <Edit3 size={16} style={{ color: 'var(--color-primary)' }} />
                </button>
                {!feature.assignee && (
                  <button onClick={() => autoAssignTask(feature.id)} className="p-2 hover:bg-primary/10 rounded-lg" title="Auto assign">
                    <UserPlus size={16} style={{ color: 'var(--color-primary)' }} />
                  </button>
                )}
                <button className="p-2 hover:bg-gray-100 rounded-lg"><MoreHorizontal size={16} /></button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {expandedFeatures.has(feature.id) && feature.tasks?.length > 0 && (
        <div className="ml-12 space-y-3">
          {feature.tasks.map(task => (
            <TaskCard key={task.id} task={task} handleTaskEdit={handleTaskEdit} autoAssignTask={autoAssignTask} getStatusIcon={getStatusIcon} getTicketNumber={getTicketNumber} />
          ))}
        </div>
      )}
    </div>
  );
}
