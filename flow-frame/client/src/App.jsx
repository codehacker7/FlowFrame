import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Layout/Navbar.jsx';
import Home from './pages/Home.jsx';
import Boards from './pages/Boards.jsx';
import Tasks from './pages/Tasks.jsx';
import TestRedux from './components/TestRedux';


function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <TestRedux />

        <Navbar />

        <div className="pt-20">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/boards" element={<Boards />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route
              path="/dashboard"
              element={
                <div className="p-6">
                  <h1 className="text-2xl font-bold">
                    Dashboard - Coming Soon
                  </h1>
                </div>
              }
            />
            <Route
              path="/profile"
              element={
                <div className="p-6">
                  <h1 className="text-2xl font-bold">
                    Profile Page - Coming Soon
                  </h1>
                </div>
              }
            />
            <Route
              path="/sprint"
              element={
                <div className="p-6">
                  <h1 className="text-2xl font-bold">
                    Sprint Page - Coming Soon
                  </h1>
                </div>
              }
            />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
