// TestRedux.jsx
import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProjectData, createFeature, createTask, updateTask, deleteTask} from '../../../src/redux/projectSlice';

// const TestRedux = () => {
//   const dispatch = useDispatch();
//   const data = useSelector((state) => state.project.data);

//   // Fetch data on load
//   useEffect(() => {
//     dispatch(fetchProjectData());
//   }, [dispatch]);

//   // Log Redux state to console
//   useEffect(() => {
//     console.log('🎯 Redux project data:', data);
//   }, [data]);

//   const handleCreateDummyTask = () => {
//     dispatch(createTask({
//       id: `T-${Math.random().toString(36).substring(2, 7)}`,
//       title: 'Dummy Task',
//       description: 'This is a test',
//       estimatedHours: 1,
//       assignee: 'Tester',
//       priority: 'low',
//       featureId: 'F1', // Make sure this feature exists in backend
//       sprintId: '1',
//       status: 'todo',
//     }));
//   };

//   return (
//     <div className="p-4">
//       <h2 className="text-lg font-bold mb-2">Test Redux Slice</h2>
//       <button
//         onClick={handleCreateDummyTask}
//         className="bg-blue-500 text-white px-4 py-2 rounded"
//       >
//         Create Dummy Task
//       </button>
//     </div>
//   );
// };

// export default TestRedux;

const TestRedux = () => {
  const dispatch = useDispatch();
  const data = useSelector((state) => state.project);

//   useEffect(() => {
//     dispatch(fetchProjectData());
//   }, [dispatch]);

//   useEffect(() => {
//     console.log('✅ fetched project data:', data);
//   }, [data]);

    const handleCreateFeature = () => {
    dispatch(
      createFeature({
        title: `New Feature ${Math.random().toString(36).substring(2, 6)}`,
        description: 'Test feature created from TestRedux',
        priority: 'medium',
        sprintId: '68521cc1856bd21cdfe21508', // replaced with actual sprint _id from MongoDB
        taskIds: [],
      })
    );
  };

  useEffect(() => {
  console.log('📦 Features state:', data.data.features);
}, [data.data.features]);

    const handleCreateTask = () => {
  dispatch(
    createTask({
      title: `Task ${Math.random().toString(36).substring(2, 6)}`,
      description: 'Created from TestRedux',
      estimatedHours: 4,
      assignee: 'Kavyansh',
      priority: 'medium',
      sprintId: '64fa4ab41f98765abc123456', // Replace with valid sprintId
      featureId: '68521cd2856bd21cdfe2150b'.trim()
    })
  );
};

const handleUpdateTask = () => {
  dispatch(
    updateTask({
      _id: '68521cdd856bd21cdfe2150e', // existing task _id
      title: 'Updated Task Title',
      description: 'Updated from Redux Test',
      estimatedHours: 6,
      assignee: 'Updated Assignee',
      priority: 'high',
      sprintId: '68521cc1856bd21cdfe21508'.trim(),
      featureId: '685226f002aba2e6f1bfa35c'.trim(),
    })
  );
};

const handleDeleteTask = () => {
  dispatch(deleteTask('68521cdd856bd21cdfe2150e')); // real task ID
};



useEffect(() => {
  console.log('🧠 Tasks updated:', data.data.tasks);
}, [data.data.tasks]);





    return (
    <div className="p-4">
      <h2 className="text-lg font-bold mb-2">Test Redux Slice</h2>
      <button
        onClick={handleCreateFeature}
        className="bg-green-600 text-white px-4 py-2 rounded"
      >
        Create Dummy Feature
      </button>

            <button onClick={handleCreateTask} className="bg-blue-500 text-white px-4 py-2 m-2 rounded">
        Create Task
        </button>

        <button onClick={handleUpdateTask} className="bg-yellow-500 text-white px-4 py-2 m-2 rounded">
        Update Task
        </button>

        <button onClick={handleDeleteTask} className="bg-red-500 text-white px-4 py-2 m-2 rounded">
        Delete Task
        </button>

    </div>
  );



//   return <div>Open console to see Redux state 🚀</div>;
};

export default TestRedux;
