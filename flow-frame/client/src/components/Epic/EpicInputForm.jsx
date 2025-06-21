import React, { useState } from "react";
import { cn } from "@/lib/utils.js";
import { ArrowRight } from "lucide-react";

const EpicInputForm = ({ onTasksGenerated }) => {
  const [epicDescription, setEpicDescription] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerateTasks = async (e) => {
    e.preventDefault();

    if (!epicDescription.trim()) {
      alert(
        "Please enter a description for your epic before generating tasks.",
      );
      return;
    }

    setIsGenerating(true);

    // Simulate AI processing
    setTimeout(() => {
      setIsGenerating(false);

      // Call the callback function if provided
      if (onTasksGenerated) {
        onTasksGenerated(epicDescription);
      }
    }, 2500);
  };

  return (
    <div className="max-w-3xl mx-auto mb-16">
      <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-xl">
        <form onSubmit={handleGenerateTasks} className="space-y-6">
          <div>
            <label className="block text-lg font-semibold mb-4 text-gray-900">
              Describe Your Epic
            </label>
            <textarea
              value={epicDescription}
              onChange={(e) => setEpicDescription(e.target.value)}
              placeholder="Tell us about your project in detail. For example: 'Build a comprehensive e-commerce platform with user authentication, product catalog, shopping cart, payment processing, order management, and admin dashboard. Include features for inventory tracking, customer reviews, and analytics...'"
              className="w-full h-48 p-6 rounded-xl border border-gray-300 bg-gray-50 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-base leading-relaxed text-gray-900"
              disabled={isGenerating}
            />
            <div className="mt-3 flex items-center justify-between">
              <span className="text-sm text-gray-500">
                {epicDescription.length} characters
              </span>
              <span className="text-sm text-gray-500">
                Be as detailed as possible for better results
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={isGenerating || !epicDescription.trim()}
            className={cn(
              "w-full py-4 px-8 rounded-xl font-semibold text-lg transition-all duration-300 flex items-center justify-center gap-3",
              "focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-lg text-white",
              isGenerating || !epicDescription.trim()
                ? "opacity-50 cursor-not-allowed bg-blue-500"
                : "hover:scale-[1.02] hover:shadow-xl transform bg-blue-500 hover:bg-blue-600",
            )}
          >
            {isGenerating ? (
              <>
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Generating Tasks with AI...
              </>
            ) : (
              <>
                Generate Tasks
                <ArrowRight size={24} />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EpicInputForm;
