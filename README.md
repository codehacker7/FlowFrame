# FlowFrame Demo Login Credentials

For TA testing, use the following accounts to log in:

**Product Manager Account**

- **Email:** manager@flowframe.com
- **Password:** Manager123

**Developer Account**

- **Email:** monicacarr@stewart.com
- **Password:** Designer123

> _Note: These accounts are seeded in the database. If you need more roles or encounter login issues, please check the backend seed script or contact the team._

---

# Milestone 3

## Test Suite

All unit & integration tests live under server/tests/.

https://github.students.cs.ubc.ca/CPSC455-2025S/team08/tree/main/flow-frame/server/tests/

### 📋 API Testing Coverage

**Total Tests: 98 passing** ✅

#### 🔐 **Authentication APIs** (50 tests)

- **POST /api/auth/signup** - User registration with validation, invite tokens, email verification
- **POST /api/auth/login** - User authentication with email verification checks
- **POST /api/auth/verify-email** - Email verification token validation
- **POST /api/auth/resend-verification** - Resend verification emails
- **PATCH /api/auth/skills** - Update user skills (role-based access)
- **POST /api/auth/update-password** - Password change with validation
- **GET /api/auth/users** - User list for ML service integration

#### 📝 **Project Management APIs** (7 tests)

- **POST /api/project** - Create projects from approved tasks
- **GET /api/project** - Fetch project data with populated relationships

#### 📋 **Task Management APIs** (31 tests)

- **POST /api/tasks/:id/assign** - Auto-assignment with ML integration
- **GET /api/tasks** - Task retrieval with filtering
- **PUT /api/tasks/:id** - Task updates and status changes
- **DELETE /api/tasks/:id** - Task deletion with cleanup

#### ✨ **Features APIs** (3 tests)

- **POST /api/features** - Feature creation with validation
- **GET /api/features** - Feature retrieval
- **PUT /api/features/:id** - Feature updates

#### 👥 **Invitations APIs** (4 tests)

- **POST /api/invites** - Send team invitations
- **GET /api/invites** - List pending invitations
- **GET /api/invites/:token** - Validate invitation tokens
- **DELETE /api/invites/:id** - Cancel invitations

#### 🤖 **AI/ML Integration APIs** (3 tests)

- **POST /api/llm/generate-tasks** - AI task generation from epic descriptions
- **Integration with ML Assignment Service** - Auto-assignment algorithms
- **Cross-service Communication** - Frontend ↔ Backend ↔ ML Service

### Run from the CLI

`cd flow-frame/server && npm install && npm test`

An interactive HTML report is generated at
`flow-frame/server/mochawesome-report/mochawesome.html.`

Open the file in your browser:

### macOS

`open mochawesome-report/mochawesome.html`

# FlowFrame – Milestone 2 Update

## Summary of Changes Since Milestone 1

### Backend Enhancements

- User Authentication

  - Implemented JWT-based authentication system.
  - Protected backend routes that require valid tokens.
  - Mongoose models for `User`, `Project`, `Sprint`, `Feature`, and `Task` established and linked via ObjectIDs.

- Modular REST API

  - CRUD APIs for `/auth`, `/projects`, `/sprints`, `/features`, `/tasks`.
  - Error handling for invalid inputs and ID mismatches.
  - AI simulation endpoint set up for frontend integration.

- MongoDB Integration
  - All data stored in MongoDB Atlas.
  - Populated relationships for easier querying and rendering on the frontend.

### Redux & State Management

- **Redux Store Design**

  - The Redux store is split into two major slices: `aiEpic` and `project`.
    - `aiEpic` handles **AI-generated but unapproved** data (used on the Epic Planning page).
    - `project` manages the **finalized, approved** data rendered on the Kanban Board.

- **aiEpic Slice**

  - Used for previewing and modifying AI-generated sprints, features, and tasks before approval.
  - Reducers:
    - `addTask`: Adds a new task to an existing or new feature within a sprint.
    - `updateTaskById`: Updates a task and migrates it if the feature or sprint changes. Automatically cleans up empty features and updates sprint references.
    - `deleteTaskById`: Deletes a task, and if the feature becomes empty, removes the feature and detaches it from its sprint.
    - `updateFeatureById`: Allows inline updates to feature metadata like title or description.
    - `deleteFeatureById`: Deletes a feature and all its tasks from a given sprint.
  - Async Thunks:
    - `fetchAIEpic`: Fetches dummy AI-generated epics from the backend.

- **project Slice**

  - Represents the structure and data for the finalized project and drives the Kanban view.
  - Reducers:
    - `updateTaskStatus`: Updates task status during drag-and-drop operations.
  - Async Thunks:
    - `fetchProjectData`: Loads project data for display on the Boards page.
    - `createProject`: Sends selected sprints/features/tasks from `aiEpic` to the backend to create a finalized project.
    - `createTask`, `createFeature`: Backend CRUD for new tasks and features.
    - `updateTask`: Updates tasks and manages cross-feature movement in state.
    - `deleteTask`: Fully removes task from state and cleans up feature/task references.

- **Inter-Slice Coordination**
  - The `createProject` thunk in `projectSlice` reads from the `aiEpic` slice to construct a payload for saving finalized data.
  - Both slices handle edge cases like:
    - Automatic deletion of empty features.
    - Feature migration across sprints.
    - Task reassignment preserving state consistency.

### Frontend Improvements

- **Epic Page Refactor**

  - Moved epic input from Home Page to Epic Page for contextual clarity.
  - AI-generated tasks are displayed immediately below the input, forming a tight feedback loop.

- **Task Lifecycle Logic**

  - Full support for task creation, editing, deletion from the Epic Page.
  - Dynamic UI shows or hides fields based on whether the task is being assigned to a new or existing feature.

- **Task Modal Enhancements**

  - Modal used for both task editing and creation.
  - When creating a task under a new feature, additional inputs are conditionally rendered.
  - Modal state management is connected to Redux reducers (`addTask`, `updateTaskById`).

- **Kanban Board**

  - After approval, data is sent to the backend and loaded in the Boards page via `projectSlice`.
  - Real-time drag-and-drop updates task status.
  - All state transitions are synced with Redux and persisted via backend calls on unmount.

- **Edge Case Handling**
  - Deleting the last task in a feature removes the feature from the sprint.
  - Features are preserved across sprints unless completely unused.
  - State is normalized using task/feature/sprint maps keyed by ID.

### AI/ML Integration

- Task Assignment Model

  - Implemented using MiniLM-L6-v2 to embed task descriptions and developer profiles.
  - Cosine similarity scoring formula:
    - 50% Skill match
    - 30% Workload availability
    - 20% Experience relevance

- Retrieval-Augmented Generation (Planned)
  - RAG pipeline scoped for Milestone 3 using ChromaDB for indexing company-specific past data.
  - Will allow AI to generate more context-aware task plans.

### Deployment Pipeline

- Dockerized Full Stack
  - Frontend, backend, and MongoDB run in isolated containers.
  - One-command deployment via Docker Compose.
  - to run the project, run the following command in the root directory:
  - docker-compose up --build
