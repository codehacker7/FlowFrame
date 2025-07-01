import React, { useState, useRef, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import SprintBreakdown from "@/components/TaskDropdown/SprintBreakdown";
import { useDispatch, useSelector } from "react-redux";
import {
  mockDevelopers,
  getPriorityColor,
  getTicketNumber,
} from "../data/staticData";
import { Portal } from "@radix-ui/react-portal";
import { createProject } from "@/redux/slices/projectSlice.js";
import { fetchUsers } from "@/redux/slices/userSlice.js";
import { useNavigate } from "react-router-dom";

const Tasks = () => {
  const { sprints, features, tasks } = useSelector(
    (state) => state.aiEpic.data,
  );

  const scrollRef = useRef(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      const offset = 80; // height of your fixed navbar
      const top = el.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: "smooth" });
    }
  }, []);

  useEffect(() => {
    dispatch(fetchUsers());
  }, [dispatch]);

  const [expandedFeatures, setExpandedFeatures] = useState(
    new Set(Object.keys(features)),
  );
  const [expandedSprints, setExpandedSprints] = useState(
    new Set(Object.keys(sprints)),
  );

  const [ModalComponent, setModalComponent] = useState(null);
  const [modalProps, setModalProps] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openModal = (Component, props = {}) => {
    setModalComponent(() => Component);
    setModalProps(props);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setModalComponent(null);
    setModalProps({});
  };

  const [selectedApprovals, setSelectedApprovals] = useState({
    sprints: new Set(),
    features: new Set(),
    tasks: new Set(),
  });

  const { toast } = useToast();

  const toggleFeatureExpansion = (featureId) => {
    const updated = new Set(expandedFeatures);
    updated.has(featureId) ? updated.delete(featureId) : updated.add(featureId);
    setExpandedFeatures(updated);
  };

  const toggleSprintExpansion = (sprintId) => {
    const updated = new Set(expandedSprints);
    updated.has(sprintId) ? updated.delete(sprintId) : updated.add(sprintId);
    setExpandedSprints(updated);
  };

  const collapseAll = () => {
    setExpandedFeatures(new Set());
    setExpandedSprints(new Set());
  };

  const expandAll = () => {
    setExpandedFeatures(new Set(Object.keys(features)));
    setExpandedSprints(new Set(Object.keys(sprints)));
  };

  const autoAssignTask = () => {
    const dev = mockDevelopers.reduce((a, b) =>
      a.currentWorkload < b.currentWorkload ? a : b,
    );
    toast({
      title: "Task auto-assigned",
      description: `Task assigned to ${dev.name} based on current workload and skills.`,
    });
  };

  const handleApprovalChange = (id, checked, type) => {
    const updated = {
      sprints: new Set(selectedApprovals.sprints),
      features: new Set(selectedApprovals.features),
      tasks: new Set(selectedApprovals.tasks),
    };

    if (type === "feature") {
      const feature = features[id];
      const sprintIdsFromTasks = new Set();

      feature?.taskIds?.forEach((taskId) => {
        const task = tasks[taskId];
        if (task?.sprintId) sprintIdsFromTasks.add(task.sprintId);
      });

      if (checked) {
        updated.features.add(id);
        feature?.taskIds?.forEach((taskId) => updated.tasks.add(taskId));
        sprintIdsFromTasks.forEach((sid) => updated.sprints.add(sid));
      } else {
        updated.features.delete(id);
        feature?.taskIds?.forEach((taskId) => updated.tasks.delete(taskId));
        sprintIdsFromTasks.forEach((sid) => {
          const stillHasFeatureInSprint = Object.values(features).some(
            (f) =>
              f.taskIds?.some((tid) => tasks[tid]?.sprintId === sid) &&
              updated.features.has(f.id),
          );
          if (!stillHasFeatureInSprint) updated.sprints.delete(sid);
        });
      }
    } else if (type === "task") {
      const task = tasks[id];
      const sprintId = task?.sprintId;
      const featureId = task?.featureId;

      if (checked) {
        updated.tasks.add(id);
        if (featureId) updated.features.add(featureId);
        if (sprintId) updated.sprints.add(sprintId);
      } else {
        updated.tasks.delete(id);

        const stillHasTaskInFeature = Object.values(tasks).some(
          (t) => t.featureId === featureId && updated.tasks.has(t.id),
        );
        if (!stillHasTaskInFeature) updated.features.delete(featureId);

        const stillHasTaskInSprint = Object.values(tasks).some(
          (t) => t.sprintId === sprintId && updated.tasks.has(t.id),
        );
        if (!stillHasTaskInSprint) updated.sprints.delete(sprintId);
      }
    }

    setSelectedApprovals(updated);
  };

  const handleApproveAll = async () => {
    const updated = {
      sprints: new Set(),
      features: new Set(),
      tasks: new Set(),
    };

    Object.entries(features).forEach(([fid, f]) => {
      updated.features.add(fid);
      f.taskIds?.forEach((tid) => {
        updated.tasks.add(tid);
        const sprintId = tasks[tid]?.sprintId;
        if (sprintId) updated.sprints.add(sprintId);
      });
    });

    await dispatch(createProject(updated)).unwrap();
    navigate("/boards");

    toast({
      title: "All features approved",
      description: "All features and tasks approved.",
    });
  };

  const handleApproveSelected = async () => {
    if (selectedApprovals.tasks.size === 0) {
      toast({
        title: "No tasks selected",
        description: "Select items to approve.",
        variant: "destructive",
      });
      return;
    }
    await dispatch(createProject(selectedApprovals)).unwrap();
    navigate("/boards");

    toast({
      title: "Selected items approved",
      description: `${selectedApprovals.tasks.size} items approved.`,
    });

    setSelectedApprovals({
      sprints: new Set(),
      features: new Set(),
      tasks: new Set(),
    });
  };

  return (
    <div className="min-h-screen" ref={scrollRef}>
      <div className="max-w-6xl mx-auto px-4 py-8">
        {Object.keys(sprints).length > 0 && (
          <>
            <SprintBreakdown
              expandedSprints={expandedSprints}
              expandedFeatures={expandedFeatures}
              openModal={openModal}
              selectedApprovals={selectedApprovals}
              onToggleSprintExpansion={toggleSprintExpansion}
              onToggleFeatureExpansion={toggleFeatureExpansion}
              onApprovalChange={handleApprovalChange}
              onAutoAssignTask={autoAssignTask}
              onExpandAll={expandAll}
              onCollapseAll={collapseAll}
              onApproveSelected={handleApproveSelected}
              onApproveAll={handleApproveAll}
              getTicketNumber={getTicketNumber}
              getPriorityColor={getPriorityColor}
            />

            {isModalOpen && ModalComponent && (
              <Portal>
                <ModalComponent
                  {...modalProps}
                  isOpen={isModalOpen}
                  onClose={closeModal}
                />
              </Portal>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Tasks;
