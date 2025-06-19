import React from 'react';
import { ListEnd, ListCollapse, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

const SprintBreakdownHeader = ({
  selectedApprovals,
  onExpandAll,
  onCollapseAll,
  onApproveSelected,
  onApproveAll,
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
          onClick={() => {}}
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
