import React from 'react';

const TaskCardBoard = ({ task, onDragStart, onClick }) => {
  const getPriorityColor = priority => {
    switch (priority) {
      case 'high':
        return 'bg-red-500';
      case 'medium':
        return 'bg-yellow-500';
      case 'low':
        return 'bg-green-500';
      default:
        return 'bg-gray-500';
    }
  };

  const handleClick = e => {
    e.preventDefault();
    e.stopPropagation();
    onClick(task);
  };

  const handleDragStart = e => {
    e.stopPropagation();
    onDragStart();
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onClick={handleClick}
      className="p-4 bg-white rounded-lg border border-gray-200 hover:shadow-md transition-all cursor-pointer group"
    >
      {/* Priority and Epic */}
      <div className="flex items-center justify-between mb-2">
        <div
          className={`w-2 h-2 rounded-full ${getPriorityColor(task.priority)}`}
        />
        {task.epic && (
          <span className="px-2 py-1 rounded text-xs font-medium bg-purple-100 text-purple-700">
            {task.epic}
          </span>
        )}
      </div>

      {/* Title */}
      <h4 className="font-medium mb-2 text-gray-900 group-hover:text-blue-600 transition-colors">
        {task.title}
      </h4>

      {/* Description */}
      {task.description && (
        <p className="text-sm mb-3 text-gray-600 line-clamp-2">
          {task.description}
        </p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>#{task.id.slice(0, 8)}</span>
        {task.assignee && (
          <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
            <span className="text-white text-xs font-medium">
              {task.assignee.charAt(0).toUpperCase()}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskCardBoard;
