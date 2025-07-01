import React, { useEffect, useState } from "react";
import TaskCardBoard from "./TaskCardBoard";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  fetchProjectData,
  updateTaskStatus,
} from "@/redux/slices/projectSlice.js";
import { fetchUsers } from "@/redux/slices/userSlice.js";

const KanbanBoard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const sprintsObj = useSelector((state) => state.project.data.sprints);
  const sprintList = Object.values(sprintsObj);
  const tasksObj = useSelector((state) => state.project.data.tasks);
  const tasks = Object.values(tasksObj);

  const [selectedSprintId, setSelectedSprintId] = useState("");
  const [draggedTask, setDraggedTask] = useState(null);
  const [isProjectManager, setIsProjectManager] = useState(false);

  useEffect(() => {
    dispatch(fetchProjectData());
    dispatch(fetchUsers());
    
    // Check if user is project manager
    const userData = localStorage.getItem("user");
    if (userData) {
      const user = JSON.parse(userData);
      setIsProjectManager(user.roles?.includes("project_manager"));
    }
  }, [dispatch]);

  useEffect(() => {
    if (sprintList.length > 0 && !selectedSprintId) {
      setSelectedSprintId(sprintList[0]._id);
    }
  }, [sprintList, selectedSprintId]);

  const filteredTasks = tasks.filter(
    (task) => task.sprintId === selectedSprintId,
  );

  const handleCreateSprint = () => {
    navigate("/epic-generator");
  };

  // Handle empty state when no sprints exist
  if (sprintList.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
        <div className="bg-gray-100 rounded-full p-6 mb-4">
          <svg
            className="w-12 h-12 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
            />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          No Sprints Available
        </h3>
        <p className="text-gray-600 mb-4 max-w-md">
          Create your first sprint to start organizing tasks on the Kanban board.
        </p>
        {isProjectManager ? (
          <button 
            onClick={handleCreateSprint}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Create Sprint
          </button>
        ) : (
          <p className="text-sm text-gray-500">
            Contact your project manager to create sprints.
          </p>
        )}
      </div>
    );
  }

  if (filteredTasks.length === 0) {
    return (
      <div className="flex flex-col gap-4 h-full">
        {/* Sprint Selector */}
        <div className="self-start">
          <select
            className="border border-gray-300 rounded px-3 py-1 text-sm shadow-sm"
            value={selectedSprintId || ""}
            onChange={(e) => setSelectedSprintId(e.target.value)}
          >
            {sprintList.map((sprint) => (
              <option key={sprint._id} value={sprint._id}>
                {sprint.title}
              </option>
            ))}
          </select>
        </div>
        
        {/* Empty State */}
        <div className="flex flex-col items-center justify-center min-h-[400px] text-center bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="bg-gray-100 rounded-full p-6 mb-4">
            <svg
              className="w-12 h-12 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No Tasks in This Sprint
          </h3>
          <p className="text-gray-600 mb-4 max-w-md">
            Get started by creating your first task for the "{sprintList.find(s => s._id === selectedSprintId)?.title}" sprint.
          </p>
          {isProjectManager ? (
            <button 
              onClick={handleCreateSprint}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Create Task
            </button>
          ) : (
            <p className="text-sm text-gray-500">
              Contact your project manager to create tasks.
            </p>
          )}
        </div>
      </div>
    );
  }

  const columns = [
    {
      id: "todo",
      title: "To Do",
      count: filteredTasks.filter((t) => t.status === "todo").length,
    },
    {
      id: "in-progress",
      title: "In Progress",
      count: filteredTasks.filter((t) => t.status === "in-progress").length,
    },
    {
      id: "done",
      title: "Done",
      count: filteredTasks.filter((t) => t.status === "done").length,
    },
  ];

  const getTasksByStatus = (status) => {
    return filteredTasks.filter((task) => task.status === status);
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
      dispatch(updateTaskStatus({ id: draggedTask._id, status }));
      setDraggedTask(null);
    }
  };

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="self-start">
        <select
          className="border border-gray-300 rounded px-3 py-1 text-sm shadow-sm"
          value={selectedSprintId || ""}
          onChange={(e) => setSelectedSprintId(e.target.value)}
        >
          {sprintList.map((sprint) => (
            <option key={sprint._id} value={sprint._id}>
              {sprint.title}
            </option>
          ))}
        </select>
      </div>
      <div className="flex gap-6 h-full">
        {columns.map((column) => (
          <div
            key={column.id}
            className="flex-1 bg-white rounded-lg shadow-sm border border-gray-200"
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, column.id)}
          >
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <h3 className="font-semibold text-gray-900">
                    {column.title}
                  </h3>
                  <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-sm font-medium">
                    {column.count}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 space-y-3 min-h-[500px]">
              {getTasksByStatus(column.id).map((task) => (
                <TaskCardBoard
                  key={task._id}
                  task={task}
                  onDragStart={() => handleDragStart(task)}
                  onClick={() => {}}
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
      </div>
    </div>
  );
};

export default KanbanBoard;
