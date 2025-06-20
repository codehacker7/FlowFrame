import React from 'react';
import { ListEnd, ListCollapse, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import EditTaskModal, {
  ModalMode,
  ModalType,
} from '@/components/TaskDropdown/EditTaskModal.jsx';
import {
  deleteFeatureById,
  updateFeatureById,
} from '@/redux/slices/aiEpicSlice.js';
import { toast } from '@/hooks/use-toast.jsx';

const SprintBreakdownHeader = ({
  selectedApprovals,
  onExpandAll,
  onCollapseAll,
  onApproveSelected,
  onApproveAll,
  openModal,
}) => {
  return (
    <div className="mb-6 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <h2
          className="text-xl font-semibold"
          style={{ color: 'var(--color-text)' }}
        >
          Sprint Breakdown
        </h2>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onExpandAll}
            className="flex items-center gap-2"
          >
            <ListEnd size={16} />
            Expand All
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onCollapseAll}
            className="flex items-center gap-2"
          >
            <ListCollapse size={16} />
            Collapse All
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          onClick={() => {
            openModal(EditTaskModal, {
              type: ModalType.TASK,
              mode: ModalMode.CREATE,
              onSave: (updateItemId, updatedItem) => {
                dispatch(
                  updateFeatureById({ id: updateItemId, updates: updatedItem })
                );
                toast({
                  title: 'Feature updated',
                  description: `Feature "${updatedItem.title}" has been updated successfully.`,
                });
              },
              onDelete: itemId => {
                dispatch(deleteFeatureById({ featureId: itemId, sprintId }));
                toast({
                  title: 'Feature deleted',
                  description: `Feature has been deleted.`,
                  variant: 'destructive',
                });
              },
              selectedProject: {
                id: 'project-1',
                name: 'Current Project',
                color: 'bg-blue-500',
              },
            });
          }}
          className="flex items-center gap-2"
        >
          <Plus size={16} />
          Create New Task
        </Button>
        <Button
          variant="outline"
          onClick={onApproveSelected}
          disabled={selectedApprovals.size === 0}
        >
          Approve Selected ({selectedApprovals.size})
        </Button>
        <Button
          onClick={onApproveAll}
          style={{ backgroundColor: 'var(--color-primary)', color: 'white' }}
        >
          Approve All
        </Button>
      </div>
    </div>
  );
};

export default SprintBreakdownHeader;
