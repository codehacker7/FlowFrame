import React, { useState } from "react";
import { Plus } from "lucide-react";
import TaskCardBoard from "./TaskCardBoard";
import { useSelector } from "react-redux";
// import TaskModal from '../TaskDropdown/EditTaskModal';

const KanbanBoard = ({ onTaskUpdate, onTaskCreate, onTaskDelete }) => {
  const [draggedTask, setDraggedTask] = useState(null);
  const tasksObj = useSelector((state) => state.aiEpic.data.tasks);
  const tasks = Object.values(tasksObj);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("create");
  const [selectedTask, setSelectedTask] = useState(null);
  const [defaultStatus, setDefaultStatus] = useState("todo");

  const columns = [
    {
      id: "todo",
      title: "To Do",
      count: tasks.filter((t) => t.status === "todo").length,
    },
    {
      id: "in-progress",
      title: "In Progress",
      count: tasks.filter((t) => t.status === "in-progress").length,
    },
    {
      id: "done",
      title: "Done",
      count: tasks.filter((t) => t.status === "done").length,
    },
  ];

  const getTasksByStatus = (status) => {
    return tasks.filter((task) => task.status === status);
  };

  const handleDragStart = (task) => {
    setDraggedTask(task);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, status) => {
    e.preventDefault();
    if (draggedTask) {
      const updatedTask = {
        ...draggedTask,
        status: status,
      };
      onTaskUpdate(updatedTask);
      setDraggedTask(null);
    }
  };

  const handleTaskClick = (task) => {
    setSelectedTask(task);
    setModalMode("edit");
    setIsModalOpen(true);
  };

  const handleCreateTask = (status) => {
    setSelectedTask(null);
    setModalMode("create");
    setDefaultStatus(status);
    setIsModalOpen(true);
  };

  const handleSaveTask = (task) => {
    if (modalMode === "create") {
      onTaskCreate(task);
    } else {
      onTaskUpdate(task);
    }
    setIsModalOpen(false);
  };

  const handleDeleteTask = (taskId) => {
    onTaskDelete(taskId);
    setIsModalOpen(false);
  };

  return (
    <div className="flex gap-6 h-full">
      {columns.map((column) => (
        <div
          key={column.id}
          className="flex-1 bg-white rounded-lg shadow-sm border border-gray-200"
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, column.id)}
        >
          {/* Column Header */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <h3 className="font-semibold text-gray-900">{column.title}</h3>
                <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-sm font-medium">
                  {column.count}
                </span>
              </div>
              <button
                onClick={() => handleCreateTask(column.id)}
                className="p-1 hover:bg-gray-100 rounded transition-colors"
                title="Add new task"
              >
                <Plus size={20} className="text-gray-500" />
              </button>
            </div>
          </div>

          {/* Tasks */}
          <div className="p-4 space-y-3 min-h-[500px]">
            {getTasksByStatus(column.id).map((task) => (
              <TaskCardBoard
                key={task.id}
                task={task}
                onDragStart={() => handleDragStart(task)}
                onClick={() => handleTaskClick(task)}
              />
            ))}
            {getTasksByStatus(column.id).length === 0 && (
              <div className="text-center py-8 text-gray-500 text-sm">
                No tasks in this column
              </div>
            )}
          </div>
        </div>
      ))}

      {/*<TaskModal*/}
      {/*  isOpen={isModalOpen}*/}
      {/*  onClose={() => setIsModalOpen(false)}*/}
      {/*  task={selectedTask}*/}
      {/*  mode={modalMode}*/}
      {/*  onSave={handleSaveTask}*/}
      {/*  onDelete={handleDeleteTask}*/}
      {/*  defaultStatus={defaultStatus}*/}
      {/*/>*/}
    </div>
  );
};

export default KanbanBoard;
