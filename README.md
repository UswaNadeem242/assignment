# Project Management System - MERN Stack

A comprehensive role-based project management system with task CRUD operations, ticket resolution, and analytics dashboard.

## Features

- **Role-Based Access Control**
  - Admin: Manage users, view system-wide analytics, oversee projects
  - Moderator (Project Manager): Create/manage projects, assign tasks, track progress, view project analytics
  - User: View assigned tasks, update status, resolve tickets

- **Task Management**
  - Full CRUD operations for projects and tasks
  - Task assignment and status tracking
  - Priority levels (low, medium, high)

- **Ticket Resolution System**
  - Users can resolve tasks with resolution notes
  - Moderators verify ticket resolutions
  - Status tracking (pending, verified, rejected)

- **Analytics Dashboard**
  - Project status (active vs completed)
  - Task distribution (open, in-progress, resolved)
  - Tickets resolved per user
  - Moderator performance metrics

## Tech Stack

- **Frontend**: React.js with TypeScript, Tailwind CSS
- **Backend**: Node.js, Express.js
- **Authentication**: JWT-based
- **Database**: MongoDB (MongoDB Atlas)

## Prerequisites

- Node.js (v16 or higher)
- MongoDB Atlas account (connection string provided)

## Installation

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory with:
```
PORT=5000
MONGODB_URI=mongodb+srv://uswawaheed:waheed3742@assignment.5vyzuyt.mongodb.net/?appName=Assignment
JWT_SECRET=your_super_secret_jwt_key_2024_secure_random_string
JWT_EXPIRE=7d
```

4. Start the backend server:
```bash
npm start
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## Usage

1. **Registration**: Create a new account with role selection (User or Moderator)
2. **Login**: Sign in with your credentials
3. **Dashboard**: View overview statistics and quick actions
4. **Projects**: Create and manage projects (Admin/Moderator)
5. **Tasks**: Create, assign, and track tasks
6. **Tickets**: Resolve tasks and verify resolutions
7. **Analytics**: View detailed analytics and performance metrics
8. **Users**: Manage users (Admin only)

## Default Roles

- **Admin**: Full system access (create with `npm run create-admin` in backend folder)
- **Moderator**: Project management and task assignment
- **User**: Task viewing and ticket resolution

## Creating Admin User

To create an admin user, run this command in the backend folder:

```bash
npm run create-admin
```

Default admin credentials:
- Email: `admin@projecthub.com`
- Password: `admin123`

**Important**: Change the password after first login for security!

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login

### Users (Admin only)
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Projects
- `GET /api/projects` - Get all projects
- `GET /api/projects/:id` - Get project by ID
- `POST /api/projects` - Create project
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

### Tasks
- `GET /api/tasks` - Get all tasks
- `GET /api/tasks/:id` - Get task by ID
- `POST /api/tasks` - Create task
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task

### Tickets
- `GET /api/tickets` - Get all tickets
- `GET /api/tickets/:id` - Get ticket by ID
- `POST /api/tickets` - Create ticket (resolve task)
- `PUT /api/tickets/:id/verify` - Verify/reject ticket

### Analytics
- `GET /api/analytics/dashboard` - Get dashboard analytics

## Notes

- The MongoDB connection string is already configured
- JWT tokens are stored in localStorage
- All API requests require authentication except login/register
- Role-based access is enforced on both frontend and backend

