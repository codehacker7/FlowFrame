import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
// Badge component - using inline spans
import { CheckCircle, Users, Brain, TrendingUp } from "lucide-react";

const AssignmentResultModal = ({ isOpen, onClose, assignmentResult }) => {
  if (!assignmentResult) return null;

  const { task, assignment, alternatives = [], reasoning } = assignmentResult;

  const getConfidenceColor = (confidence) => {
    if (confidence >= 0.8) return "bg-green-100 text-green-800";
    if (confidence >= 0.6) return "bg-yellow-100 text-yellow-800";
    return "bg-red-100 text-red-800";
  };

  const getConfidenceLabel = (confidence) => {
    if (confidence >= 0.8) return "High Confidence";
    if (confidence >= 0.6) return "Medium Confidence";
    return "Low Confidence";
  };

  const formatPercentage = (value) => Math.round(value * 100);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CheckCircle className="text-green-600" size={20} />
            Task Assignment Complete
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Task Info */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-2">Task Details</h3>
            <p className="text-gray-700 font-medium">{task?.title}</p>
            {task?.description && (
              <p className="text-gray-600 text-sm mt-1">{task.description}</p>
            )}
            <div className="flex items-center gap-2 mt-2">
              <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                {task?.priority} priority
              </span>
              <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                {task?.estimatedHours}h estimated
              </span>
            </div>
          </div>

          {/* Assignment Result */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <Users size={16} />
                Assigned Developer
              </h3>
              <span
                className={`px-2 py-1 rounded text-xs ${getConfidenceColor(assignment.confidence)}`}
              >
                {getConfidenceLabel(assignment.confidence)} (
                {formatPercentage(assignment.confidence)}%)
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <span className="text-white font-medium">
                  {assignment.userName?.charAt(0)?.toUpperCase() || "U"}
                </span>
              </div>
              <div>
                <p className="font-medium text-gray-900">
                  {assignment.userName}
                </p>
                <div className="flex flex-col gap-1">
                  <p className="text-gray-600 text-sm capitalize">
                    {assignment.userRole || "developer"}
                  </p>
                  {assignment.userSkills &&
                    assignment.userSkills.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {assignment.userSkills
                          .slice(0, 3)
                          .map((skill, index) => (
                            <span
                              key={index}
                              className="px-1.5 py-0.5 bg-blue-100 text-blue-700 text-xs rounded"
                            >
                              {skill}
                            </span>
                          ))}
                        {assignment.userSkills.length > 3 && (
                          <span className="text-gray-400 text-xs">
                            +{assignment.userSkills.length - 3} more
                          </span>
                        )}
                      </div>
                    )}
                </div>
              </div>
            </div>
          </div>

          {/* Reasoning Breakdown */}
          {reasoning && (
            <div className="bg-purple-50 p-4 rounded-lg">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Brain size={16} />
                Assignment Reasoning
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Skill Match:</span>
                    <span className="font-medium">
                      {formatPercentage(reasoning.skill_match)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">
                      Workload Availability:
                    </span>
                    <span className="font-medium">
                      {formatPercentage(reasoning.workload_availability)}%
                    </span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Experience Fit:</span>
                    <span className="font-medium">
                      {formatPercentage(reasoning.experience_fit)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Priority Alignment:</span>
                    <span className="font-medium">
                      {formatPercentage(reasoning.priority_alignment)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Alternative Candidates */}
          {alternatives.length > 0 && (
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <TrendingUp size={16} />
                Alternative Candidates
              </h3>
              <div className="space-y-2">
                {alternatives.slice(0, 3).map((candidate, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-white rounded border"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                        <span className="text-gray-600 text-xs font-medium">
                          {candidate.name?.charAt(0)?.toUpperCase() || "U"}
                        </span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-gray-700 font-medium">
                          {candidate.name}
                        </span>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-gray-500 text-xs capitalize">
                            {candidate.role || "developer"}
                          </span>
                          {candidate.skills && candidate.skills.length > 0 && (
                            <div className="flex gap-1">
                              {candidate.skills
                                .slice(0, 2)
                                .map((skill, skillIndex) => (
                                  <span
                                    key={skillIndex}
                                    className="px-1 py-0.5 bg-gray-100 text-gray-600 text-xs rounded"
                                  >
                                    {skill}
                                  </span>
                                ))}
                              {candidate.skills.length > 2 && (
                                <span className="text-gray-400 text-xs">
                                  +{candidate.skills.length - 2}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                        {formatPercentage(candidate.confidence_score)}%
                      </span>
                      <span className="text-xs text-gray-500">
                        #{index + 2}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Close Button */}
          <div className="flex justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AssignmentResultModal;
