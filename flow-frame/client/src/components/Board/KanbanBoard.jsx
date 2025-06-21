import React, { useEffect, useState } from "react";
import TaskCardBoard from "./TaskCardBoard";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchProjectData,
  updateTaskStatus,
} from "@/redux/slices/projectSlice.js";

const KanbanBoard = () => {
  const dispatch = useDispatch();

  const sprintsObj = useSelector((state) => state.project.data.sprints);
  const sprintList = Object.values(sprintsObj);
  const tasksObj = useSelector((state) => state.project.data.tasks);
  const tasks = Object.values(tasksObj);

  const [selectedSprintId, setSelectedSprintId] = useState(
    sprintList.length > 0 ? sprintList[0].id : null,
  );
  const [draggedTask, setDraggedTask] = useState(null);

  useEffect(() => {
    dispatch(fetchProjectData());
  }, [dispatch]);

  useEffect(() => {
    if (sprintList.length > 0 && !selectedSprintId) {
      setSelectedSprintId(sprintList[0].id);
    }
  }, [sprintList]);

  const filteredTasks = tasks.filter(
    (task) => task.sprintId === selectedSprintId,
  );

  if (filteredTasks.length === 0) {
    return;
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
      dispatch(updateTaskStatus({ id: draggedTask.id, status }));
      setDraggedTask(null);
    }
  };

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Sprint Selector */}
      <div className="self-start">
        <select
          className="border border-gray-300 rounded px-3 py-1 text-sm shadow-sm"
          value={selectedSprintId}
          onChange={(e) => setSelectedSprintId(e.target.value)}
        >
          {sprintList.map((sprint) => (
            <option key={sprint.id} value={sprint.id}>
              {sprint.title}
            </option>
          ))}
        </select>
      </div>
      {/* Kanban Columns */}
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
                  <h3 className="font-semibold text-gray-900">
                    {column.title}
                  </h3>
                  <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-sm font-medium">
                    {column.count}
                  </span>
                </div>
                {/*<button*/}
                {/*  onClick={() => {}}*/}
                {/*  className="p-1 hover:bg-gray-100 rounded transition-colors"*/}
                {/*  title="Add new task"*/}
                {/*>*/}
                {/*  <Plus size={20} className="text-gray-500" />*/}
                {/*</button>*/}
              </div>
            </div>

            {/* Tasks */}
            <div className="p-4 space-y-3 min-h-[500px]">
              {getTasksByStatus(column.id).map((task) => (
                <TaskCardBoard
                  key={task.id}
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
