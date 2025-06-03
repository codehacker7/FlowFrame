import React, { useState } from 'react';
import { cn } from './lib/utils';
import { Zap, ArrowRight } from 'lucide-react';

const Home: React.FC = () => {
  const [epicDescription, setEpicDescription] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [showSuccess, setShowSuccess] = useState<boolean>(false);

  const handleGenerateTasks = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!epicDescription.trim()) {
      alert(
        'Please enter a description for your epic before generating tasks.'
      );
      return;
    }

    setIsGenerating(true);

    // Simulate AI processing
    setTimeout(() => {
      setIsGenerating(false);
      setShowSuccess(true);

      // Hide success message after 3 seconds
      setTimeout(() => setShowSuccess(false), 3000);
    }, 2500);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Success Toast */}
      {showSuccess && (
        <div className="fixed bottom-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50">
          Tasks generated successfully!
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg">
              <Zap size={40} className="text-white" />
            </div>
          </div>

          <h1 className="text-5xl font-bold mb-6 text-gray-900">
            Transform Ideas into{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-purple-600">
              Action
            </span>
          </h1>

          <p className="text-xl mb-4 text-gray-600">
            Describe your project epic and let AI break it down into manageable
            tasks, assign them intelligently, and keep everything in sync.
          </p>

          <p className="text-lg text-gray-600">
            The future of project management is here - powered by artificial
            intelligence.
          </p>
        </div>

        {/* Epic Input Card */}
        <div className="max-w-3xl mx-auto mb-16">
          <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-xl">
            <form onSubmit={handleGenerateTasks} className="space-y-6">
              <div>
                <label className="block text-lg font-semibold mb-4 text-gray-900">
                  Describe Your Epic
                </label>
                <textarea
                  value={epicDescription}
                  onChange={e => setEpicDescription(e.target.value)}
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
                  'w-full py-4 px-8 rounded-xl font-semibold text-lg transition-all duration-300 flex items-center justify-center gap-3',
                  'focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-lg text-white',
                  isGenerating || !epicDescription.trim()
                    ? 'opacity-50 cursor-not-allowed bg-blue-500'
                    : 'hover:scale-[1.02] hover:shadow-xl transform bg-blue-500 hover:bg-blue-600'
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
      </div>
    </div>
  );
};

export default Home;