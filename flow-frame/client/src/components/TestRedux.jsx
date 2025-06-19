// TestRedux.jsx
import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchProjectData,
  createProject,
  createFeature,
  createTask,
  updateTask,
  deleteTask,
} from '../../../src/redux/projectSlice';

const TestRedux = () => {
  const dispatch = useDispatch();
  const data = useSelector((state) => state.project); // contains `project` key

  
  // Sample project payload
  const projectPayload = {
    name: 'FlowFrame Mock Project',
    sprints: [
      {
        title: 'Sprint 1',
        description: 'Authentication and onboarding',
        features: [
          {
            title: 'Login Page',
            description: 'Responsive login UI with OAuth',
            priority: 'high',
            tasks: [
              {
                title: 'Design UI',
                description: 'Responsive layout',
                estimatedHours: 3,
                assignee: 'Alice',
                priority: 'medium',
              },
              {
                title: 'Google OAuth',
                description: 'Google sign-in',
                estimatedHours: 2,
                assignee: 'Bob',
                priority: 'high',
              },
            ],
          },
          {
            title: 'Sign-Up Flow',
            description: 'Sign-up form and validation',
            priority: 'medium',
            tasks: [
              {
                title: 'Form Validation',
                description: 'Yup client-side validation',
                estimatedHours: 2,
                assignee: null,
                priority: 'low',
              },
              {
                title: 'Connect Backend',
                description: 'Create user API',
                estimatedHours: 3,
                assignee: 'Charlie',
                priority: 'high',
              },
            ],
          },
        ],
      },
      {
        title: 'Sprint 2',
        description: 'User dashboard and analytics',
        features: [
          {
            title: 'Dashboard UI',
            description: 'User dashboard components',
            priority: 'medium',
            tasks: [
              {
                title: 'Card Layout',
                description: 'Summary grid layout',
                estimatedHours: 2,
                assignee: 'Dana',
                priority: 'medium',
              },
            ],
          },
          {
            title: 'Usage Analytics',
            description: 'Track and visualize user activity',
            priority: 'high',
            tasks: [
              {
                title: 'Tracking Events',
                description: 'Analytics backend',
                estimatedHours: 4,
                assignee: 'Erik',
                priority: 'high',
              },
              {
                title: 'Charts',
                description: 'Usage charts with Chart.js',
                estimatedHours: 3,
                assignee: null,
                priority: 'medium',
              },
            ],
          },
        ],
      },
    ],
  };

  // // Fetch project data on mount
  // useEffect(() => {
  //   dispatch(fetchProjectData());
  // }, [dispatch]);

  // // Log project creation/update
  // useEffect(() => {
  //   if (data?.project) {
  //     console.log('🆕 Project created or updated:', data.project);
  //   }
  // }, [data.project]);

  // Log feature updates safely
  // useEffect(() => {
  //   if (data?.project?.features) {
  //     console.log('📦 Features state:', data.project.features);
  //   }
  // }, [data.project?.features]);


  // === Handlers ===

  const handleCreateProject = () => {
    dispatch(createProject(projectPayload));
  };

  const handleCreateFeature = () => {
    dispatch(
      createFeature({
        title: `New Feature ${Math.random().toString(36).substring(2, 6)}`,
        description: 'Test feature created from TestRedux',
        priority: 'medium',
        sprintId: '68545beb00a037bb9cc09d0e',
        taskIds: [],
      })
    );
  };

  const handleCreateTask = async () => {
     const result = await dispatch(fetchProjectData()).unwrap();
 
   const app = await dispatch(
      createTask({
        title: `phil ${Math.random().toString(36).substring(2, 5)}`,
        description: 'hello',
        estimatedHours: 4,
        assignee: 'yo',
        priority: 'medium',
        sprintId: '6854678900a037bb9cc09fa2',
        featureId: '6854678900a037bb9cc09fa4',
      })
    );
   

  };

  const handleUpdateTask = async () => {
    const result = await dispatch(fetchProjectData()).unwrap();
  dispatch(updateTask({
    _id: '685466e500a037bb9cc09f33',  // 🔁 Replace with actual task ID
    title: ' Updated Task Title',
    description: 'Edited from TestRedux UI',
    estimatedHours: 8,
    assignee: 'Kavyansh B.',
    priority: 'high',
    sprintId: '685466e500a037bb9cc09f2d',   //  Still required
    featureId: '685466e500a037bb9cc09f36'  // 🔁Still required
  }));
};
const handleDeleteTask = async() => {
  // await dispatch(fetchProjectData()).unwrap();

  // // const taskIds = data.project.tasks;

  // const taskMap = data.project.tasks;
  // console.log(taskMap)

  const result = await dispatch(fetchProjectData()).unwrap(); // fetch latest

  // Access the freshest task map from the fetch result (not from `data`)
  const taskMap = result.taskIds.reduce((acc, task) => {
    acc[task._id] = task;
    return acc;
  }, {});
  console.log(taskMap)


  const taskIds = Object.keys(taskMap); // convert to array of IDs

  
  if (taskIds.length === 0) {
    console.warn('⚠️ No tasks to delete');
    return;
  }

  const taskIdToDelete = taskIds[taskIds.length - 1]; // delete the most recently added
  dispatch(deleteTask(taskIdToDelete)).then(async () => {
    console.log(`🗑️ Deleted task with ID: ${taskIdToDelete}`);
    const result1 = await dispatch(fetchProjectData()).unwrap(); // fetch latest
    console.log("result is ", result1)
  });

   
};



   useEffect(() => {
    if (data?.project.tasks) {
      console.log('🆕 tasks created or updated:', data.project);
    }
  }, [data.project.tasks]);

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Test Redux Slice</h2>

      <button
        onClick={handleCreateProject}
        className="bg-purple-600 text-white px-4 py-2 m-2 rounded"
      >
        Create Project
      </button>

      <button
        onClick={handleCreateFeature}
        className="bg-green-600 text-white px-4 py-2 m-2 rounded"
      >
        Create Dummy Feature
      </button>

       <button
        onClick={handleCreateTask}
        className="bg-blue-600 text-white px-4 py-2 m-2 rounded"
      >
         Create Task
      </button>

          <button
      onClick={handleUpdateTask}
      className="bg-yellow-500 text-white px-4 py-2 m-2 rounded"
    >
      Update Task
    </button>

        <button
      onClick={handleDeleteTask}
      className="bg-red-600 text-white px-4 py-2 m-2 rounded"
    >
      Delete Last Task
</button>
    </div>
  );
};

export default TestRedux;
