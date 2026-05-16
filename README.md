# Team Task Manager

![App Preview Placeholder](placeholder.png)

**Live URL**: [Replace with Railway App URL]  
**GitHub Repo**: [Replace with GitHub Repo URL]

## Project Overview
The **Team Task Manager** is a full-stack, role-based project management application designed for teams. It allows users to securely sign up, create projects, invite members, and assign tasks. It features a robust permission system where Project Admins have full control, and Members are restricted to viewing and updating their assigned tasks.

## Features
- **JWT Authentication**: Secure user registration, login, and protected routes with hashed passwords using bcrypt.
- **Role-Based Access Control (RBAC)**: Enforces `ADMIN` and `MEMBER` privileges seamlessly on both the frontend UI and backend API.
- **Real-time Validations**: Task assignments are validated against project membership.
- **Dynamic Dashboard**: High-level analytical overview showing Total Tasks, Tasks by Status, Task Count per User, and Overdue Tasks.
- **Monorepo Architecture**: Clean separation of React Client and Express Server inside a single repository.

## Tech Stack
- **Frontend**: React, Vite, Tailwind CSS, React Router, Axios, Lucide React (Icons).
- **Backend**: Node.js, Express.js, JSONWebToken (JWT), bcrypt.
- **Database**: PostgreSQL (Relational Database).
- **ORM**: Prisma Client.
- **Deployment**: Railway.

## Database Models (Prisma)
- **`User`**: `id`, `name`, `email` (unique), `password` (hashed).
- **`Project`**: `id`, `name`, `description`, `creatorId` (relation to User).
- **`ProjectMember`**: Junction table linking `Project` and `User`. Includes `role` Enum (`ADMIN`, `MEMBER`).
- **`Task`**: `id`, `title`, `description`, `dueDate`, `priority` (Enum), `status` (Enum), `projectId`, `assignedTo`.

---

## Local Setup Steps

### Prerequisites
- Node.js installed on your machine.
- PostgreSQL database running locally (or via a cloud provider like Neon/Supabase).

### 1. Install Dependencies
```bash
# This installs dependencies for the root, client, and server
npm run install:all
```

### 2. Environment Variables
Create a `.env` file inside the `/server` directory and copy the contents from `.env.example`:
```env
PORT=5000
DATABASE_URL="postgresql://postgres:password@localhost:5432/taskmanager?schema=public"
JWT_SECRET="supersecretjwtkey"
NODE_ENV="development"
```

### 3. Setup the Database
Navigate to the server directory and run Prisma migrations to build your tables and seed demo data:
```bash
cd server
npx prisma migrate dev --name init
```

### 4. Start the Application
Open two separate terminal windows in the root directory:
```bash
# Terminal 1: Starts the Express Backend
npm run dev:server

# Terminal 2: Starts the Vite React Frontend
npm run dev:client
```
The App will be running at `http://localhost:3000`.

---

## API Routes
**Auth**:
- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/auth/me`

**Projects**:
- `POST /api/projects` (Create project)
- `GET /api/projects` (List user's projects)
- `GET /api/projects/:id` (Get details & tasks)
- `POST /api/projects/:id/members` (Admin only)
- `DELETE /api/projects/:id/members/:userId` (Admin only)

**Tasks**:
- `POST /api/tasks` (Admin only)
- `GET /api/tasks/project/:projectId`
- `GET /api/tasks/:id`
- `PATCH /api/tasks/:id` (Admin full access; Members only assigned status)
- `DELETE /api/tasks/:id` (Admin only)

**Dashboard**:
- `GET /api/dashboard/project/:projectId`

---

## Railway Deployment Steps

This project is configured to be deployed easily as a single service on Railway.

1. Create a [Railway](https://railway.app/) account and click **New Project**.
2. Select **Provision PostgreSQL** to create a fresh cloud database.
3. Connect your GitHub repository and select this repository.
4. Go to your newly created App Service -> **Variables**. Add the following:
   - `DATABASE_URL`: *(Use the connection string provided by Railway's PostgreSQL service)*
   - `JWT_SECRET`: *(A secure random string)*
   - `NODE_ENV`: `production`
   - `PORT`: `5000` *(Railway provides this automatically, but you can explicitly set it)*
5. **Build and Start Commands**: Railway will automatically detect the `package.json` in the root. 
   - Because we defined `"build": "cd client && npm install && npm run build && cd ../server && npm install && npx prisma generate"` and `"start": "cd server && npm start"`, Railway will correctly build the React app, generate Prisma, and start the Express server.
6. Under **Settings -> Domains**, click **Generate Domain** to get your public Live URL.
7. To push the database schema to production, open the Railway CLI or a local terminal connected to your Railway DB URL and run: `npx prisma db push`.

---

## Demo Credentials (Seeded Data)

When you run Prisma migrations locally, the seed script (`server/prisma/seed.js`) generates demo data:
- **Admin Login**: `admin@test.com`
- **Member Login**: `member@test.com`
- **Password**: `password123` (for both)

---

