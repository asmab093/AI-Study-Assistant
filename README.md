# AI Study Assistant
A full-stack mobile study tracking, focus, and AI-assisted learning application built with **React Native (Expo)**, **Node.js / Express**, and **MongoDB**. Designed for personalized academic productivity, it features secure JWT authentication, strict per-user data isolation, real-time focus tracking, study planning, analytics, and an integrated AI Tutor.## App Screenshots.
## App Screenshots
<img width="738" height="1600" alt="User Profile Light" src="https://github.com/user-attachments/assets/caa2fd1e-71b7-4e10-a2c1-68b5ad446f0f" />
<img width="738" height="1600" alt="User Profile dark" src="https://github.com/user-attachments/assets/b3cfeddb-49d9-4342-9044-3cc94023f83c" />
<img width="738" height="1600" alt="Topics Screen" src="https://github.com/user-attachments/assets/d8c84e0b-1c72-4276-9573-650f87e0e027" />
<img width="738" height="1600" alt="Topic Details Screen" src="https://github.com/user-attachments/assets/c15bfad0-c7e5-41af-9f20-9d47b00f8847" />
<img width="738" height="1600" alt="Subjects   Topics Screen" src="https://github.com/user-attachments/assets/e3a7ade9-bc86-4cdd-b417-0bbf5622596d" />
<img width="738" height="1600" alt="Study Planner Subject Addition" src="https://github.com/user-attachments/assets/df0d0b31-013a-4f43-b9a4-ee6cf13826be" />
<img width="738" height="1600" alt="Study Planner Screen" src="https://github.com/user-attachments/assets/fa401ecb-110d-4c96-a5d7-1b7c888dc9cb" />
<img width="738" height="1600" alt="Quiz Generation Screen" src="https://github.com/user-attachments/assets/81cabae3-3719-44a1-b460-125fb1bb06b1" />
<img width="738" height="1600" alt="Generated Quiz Screen" src="https://github.com/user-attachments/assets/86e3f10e-30ae-4ec1-9d6b-5fe56e69b2a1" />
<img width="738" height="1600" alt="Generated Flascards Screen" src="https://github.com/user-attachments/assets/608d1eae-9a32-4c1c-bb2f-b5591986f270" />
<img width="738" height="1600" alt="Flashcards Screen" src="https://github.com/user-attachments/assets/688944fc-f846-4207-baa9-bbf81448ee6e" />
<img width="738" height="1600" alt="HomeScreen" src="https://github.com/user-attachments/assets/c5e87aa7-803a-4c35-bdc4-c72ba15e4964" />
<img width="738" height="1600" alt="SignIn" src="https://github.com/user-attachments/assets/df322b70-44d6-4d8f-bbb3-b2d0b2be3549" />
<img width="738" height="1600" alt="SignUp" src="https://github.com/user-attachments/assets/20d6398e-cfa9-42af-a85d-c9309af93deb" />
## Key Features

### 1. Authentication & Session Persistence
- **Account Management:** Full user registration (`POST /api/auth/register`) and login (`POST /api/auth/login`) using hashed passwords and JSON Web Tokens (JWT).
- **Encrypted Client Storage:** Stores the authentication token (`userToken`) and cached user profile (`loggedInUser`) securely on device via `expo-secure-store`.
- **Seamless Session Restoration:** Automatically restores active sessions upon app launch, refreshes user data in the background (`GET /api/auth/me`), and gracefully falls back to cached credentials when offline.
- **Automatic Header Injection:** Uses an `axios` request interceptor to attach `Authorization: Bearer <token>` to every protected API call.

### 2. Strict Per-User Data Isolation
- **Route Protection:** Custom JWT middleware (`authMiddleware.js`) verifies tokens on protected endpoints and binds the authenticated `req.userId`.
- **User-Scoped Queries:** Study sessions (`GET /api/study-sessions` and `POST /api/study-sessions`) are strictly queried and saved under `req.userId`, ensuring every account maintains isolated study logs, charts, and progress metrics.

### 3. Home Dashboard & Weekly Progress Tracking
- **Interactive Weekly Activity Chart:** Visualizes Monday–Sunday study consistency with an instant toggle between **Minutes** and **Hours**.
- **Goal & Metric Cards:** Tracks total weekly study time, daily average, and a live progress bar toward the user's configured daily study target.

### 4. Background-Safe Focus Timer
- **Timestamp-Based Accuracy:** Calculates elapsed study duration using start timestamps so timers remain accurate even if the app goes to the background or the screen locks.
- **Session Logging:** Automatically records completed or partial study sessions directly to MongoDB under the logged-in user's account.

### 5. Study Planner & Subject Management
- **Task & Goal Scheduling:** Create, organize, complete, and delete study tasks in the **Study Planner**, or launch a focus timer directly from a scheduled task.
- **Structured Subject Hierarchy:** Organize coursework by subjects and individual topics for targeted study tracking.

### 6. AI Study Tutor & Detailed Analytics
- **AI Tutor:** Interactive AI assistant to help explain concepts, summarize topics, and answer study questions on demand.
- **Study Analytics:** Breakdown of study distribution across subjects and sessions over time.

### 7. User Profile & Customization
- **Profile Synchronization:** View and edit `Full Name` and `Email` in `ProfileScreen.js`, syncing updates simultaneously to MongoDB (`PUT /api/auth/profile`), `expo-secure-store`, and global app state.
- **Personalization & Security:** Switch between **Light** and **Dark** themes, choose daily study goal presets, update account passwords, and sign out cleanly.

---

## Tech Stack

- **Frontend:** React Native, Expo, React Navigation, Axios, Expo SecureStore
- **Backend:** Node.js, Express.js, JSON Web Tokens (JWT), bcryptjs
- **Database:** MongoDB Atlas & Mongoose ODM

---

## Project Structure

```text
AI-Study-Assistant/
├── aistudy-frontend/             # React Native (Expo) mobile application
│   ├── App.js                    # Navigation, auth restoration, Home, Timer, Planner
│   ├── assets/                   # App icons, logos, and static images
│   ├── screens/
│   │   ├── ProfileScreen.js      # Profile editing, theme toggle, daily goals, logout
│   │   ├── SignInScreen.js       # User login interface
│   │   ├── SignUpScreen.js       # User registration interface
│   │   ├── SubjectsStack.js      # Subjects & topics navigation flow
│   │   ├── AITutorScreen.js      # AI study assistant interface
│   │   └── AnalyticsScreen.js    # Study breakdown and performance metrics
│   └── services/                 # API client & helper services
├── backend/                      # Node.js + Express REST API
│   ├── middleware/
│   │   └── authMiddleware.js     # JWT verification & req.userId injection
│   ├── models/
│   │   ├── User.js               # User schema & password verification
│   │   └── StudySession.js       # User-scoped study session schema
│   └── routes/
│       ├── authRoutes.js         # /register, /login, /me, /profile, /forgot-password
│       └── studySessionRoutes.js # Protected GET & POST /api/study-sessions
├── screenshots/                  # App UI screenshots displayed in README
├── .gitignore
└── README.md
Local Setup & Installation
1. Backend Setup
Navigate to the backend folder and install dependencies:
cd backend
npm install
Create a .env file inside backend/:
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret_key
Start the backend server:
npm start
2. Frontend Setup
Navigate to the frontend folder and install dependencies:
cd aistudy-frontend
npm install
#Update API_URL in App.js and screens/ProfileScreen.js with your backend server's reachable local IP or deployed URL (e.g., http://192.168.x.x:5000/api).
Start the Expo development server:
npx expo start --clear
### 3. Sync Your Local Folder Afterwards
Because you edited `README.md` directly on GitHub, run `git pull` in `D:\AI-Study-Assistant` before your next local commit so your local copy stays in sync with GitHub.

