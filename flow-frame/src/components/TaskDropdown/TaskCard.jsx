import { Clock, Edit3, UserPlus } from 'lucide-react';


export default function TaskCard({
  task,
  handleTaskEdit,
  autoAssignTask,
  getStatusIcon,
  getTicketNumber,
}) {
  return (
    <div
      className="p-4 rounded-lg border hover:shadow-sm transition"
      style={{
        backgroundColor: 'var(--color-background)',
        borderColor: 'var(--color-border)',
      }}
    >
      <div className="flex gap-3">
        <div className="mt-0.5">{getStatusIcon(task.status)}</div>
        <div className="flex-1">
          <div className="flex justify-between gap-3">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h5
                  className="font-medium"
                  style={{ color: 'var(--color-text)' }}
                >
                  {task.title}
                </h5>
                <span
                  className="px-2 py-1 rounded-md text-xs font-mono bg-primary/10"
                  style={{ color: 'var(--color-primary)' }}
                >
                  {getTicketNumber(task.id)}
                </span>
              </div>
              {task.description && (
                <p
                  className="text-sm mb-2"
                  style={{ color: 'var(--color-textSecondary)' }}
                >
                  {task.description}
                </p>
              )}
              <div className="flex gap-3 text-sm">
                <span className="flex items-center gap-1">
                  <Clock size={12} />
                  <span style={{ color: 'var(--color-text)' }}>
                    {task.estimatedHours}h
                  </span>
                </span>
                {task.assignee && (
                  <span
                    className="font-medium"
                    style={{ color: 'var(--color-primary)' }}
                  >
                    {task.assignee}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => handleTaskEdit(task)}
                className="p-1.5 hover:bg-primary/10 rounded cursor-pointer"
                title="Edit task"
              >
                <Edit3 size={14} style={{ color: 'var(--color-primary)' }} />
              </button>
              {!task.assignee && (
                <button
                  onClick={() => autoAssignTask(task.id)}
                  className="p-1.5 hover:bg-primary/10 rounded"
                  title="Auto assign"
                >
                  <UserPlus
                    size={14}
                    style={{ color: 'var(--color-primary)' }}
                  />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
