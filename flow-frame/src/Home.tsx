import React from 'react';
import { Zap } from 'lucide-react';

const Home: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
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
      </div>
    </div>
  );
};

export default Home;