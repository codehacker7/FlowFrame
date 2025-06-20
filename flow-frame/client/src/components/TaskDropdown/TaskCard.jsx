import React from 'react';
import { cn } from '@/lib/utils';
import { Clock, Edit3, UserPlus } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { useDispatch, useSelector } from 'react-redux';
import EditTaskModal, {
  ModalMode,
  ModalType,
} from '@/components/TaskDropdown/EditTaskModal.jsx';
import { deleteTaskById, updateTaskById } from '@/redux/slices/aiEpicSlice.js';
import { toast } from '@/hooks/use-toast.jsx';

const TaskCard = ({
  taskId,
  selectedApprovals,
  onApprovalChange,
  onAutoAssignTask,
  getTicketNumber,
  openModal,
}) => {
  const task = useSelector(state => state.aiEpic.data.tasks[taskId]);
  const dispatch = useDispatch();
  const onTaskEdit = task => {
    openModal(EditTaskModal, {
      item: task,
      type: ModalType.TASK,
      mode: ModalMode.EDIT,
      onSave: (updateItemId, updatedItem) => {
        dispatch(updateTaskById({ id: updateItemId, updates: updatedItem }));
        toast({
          title: 'Task updated',
          description: `Task "${updatedItem.title}" has been updated successfully.`,
        });
      },
      onDelete: itemId => {
        dispatch(deleteTaskById(itemId));
        toast({
          title: 'Task deleted',
          description: `Task has been deleted.`,
          variant: 'destructive',
        });
      },
      selectedProject: {
        id: 'project-1',
        name: 'Current Project',
        color: 'bg-blue-500',
      },
    });
  };
  return (
    <div
      className="p-4 rounded-lg border border-border/50 hover:shadow-sm transition-all duration-200"
      style={{
        backgroundColor: 'var(--color-background)',
        borderColor: 'var(--color-border)',
      }}
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5">
          <Checkbox
            checked={selectedApprovals.has(task.id) || task.isApproved}
            onCheckedChange={checked => onApprovalChange(task.id, checked)}
            disabled={task.isApproved}
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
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
                {task.isApproved && (
                  <span className="px-2 py-1 rounded-md text-xs font-medium bg-green-100 text-green-800">
                    APPROVED
                  </span>
                )}
              </div>
              {task.description && (
                <p
                  className="text-sm mb-2 leading-relaxed"
                  style={{ color: 'var(--color-textSecondary)' }}
                >
                  {task.description}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-3 text-sm">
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
                <span
                  className={cn(
                    'px-2 py-1 rounded-full text-xs font-medium',
                    task.priority === 'high'
                      ? 'bg-red-100 text-red-800'
                      : task.priority === 'medium'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-green-100 text-green-800'
                  )}
                >
                  {task.priority?.toUpperCase()}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => onTaskEdit(task)}
                className="p-1.5 hover:bg-primary/10 rounded transition-colors"
                title="Edit task"
              >
                <Edit3 size={14} style={{ color: 'var(--color-primary)' }} />
              </button>

              {!task.assignee && (
                <button
                  onClick={() => onAutoAssignTask(task.id)}
                  className="p-1.5 hover:bg-primary/10 rounded transition-colors"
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
};

export default TaskCard;
