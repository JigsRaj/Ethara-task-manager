# Ethara Task Manager

A production-ready, full-stack team task management application built for **ethara.ai**. Manage projects, assign tasks, track progress, and collaborate with your team — all in one place.

---

## Features

- **Authentication** — JWT-based login/signup with access + refresh token rotation
- **Projects** — Create projects, manage members, set roles (Admin / Member)
- **Tasks** — Full CRUD with status, priority, assignee, due dates
- **Dashboard** — Overview of your tasks, overdue items, project progress, and recent activity
- **Role-Based Access Control** — Admins can manage everything; Members update their own tasks
- **Filtering & Sorting** — Filter tasks by status, priority, or assignee
- **Overdue Highlighting** — Visual indicators for past-due tasks
- **Responsive UI** — Works on mobile and desktop

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, React Router v6 |
| Data Fetching | TanStack React Query, Axios |
| Backend | Node.js, Express.js |
| Database | PostgreSQL via Prisma ORM |
| Auth | JWT (access + refresh tokens), bcrypt |
| Validation | Zod (server-side) |
| Notifications | react-hot-toast |
| Deployment | Railway (backend + DB), Vercel (frontend) |

---

## Project Structure

```
ethara-task-manager/
├── client/                  # React frontend (Vite)
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/      # Layout, Navbar
│   │   │   ├── modals/      # MemberModal
│   │   │   └── ui/          # Shared UI components
│   │   ├── contexts/        # AuthContext
│   │   ├── pages/           # Route pages
│   │   ├── services/        # Axios API instance
│   │   └── App.jsx
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── server/                  # Express backend
│   ├── prisma/
│   │   ├── schema.prisma    # Database schema
│   │   └── seed.js          # Seed script
│   └── src/
│       ├── controllers/     # Route handlers
│       ├── middleware/       # Auth, error handler
│       ├── routes/          # Express routers
│       ├── utils/           # Prisma client, helpers
│       ├── validations/     # Zod schemas
│       └── index.js
│
└── README.md
```

---

## Local Setup

### Prerequisites
- Node.js 18+
- PostgreSQL database (local or remote)
- npm

### 1. Clone the repository

```bash
git clone https://github.com/your-org/ethara-task-manager.git
cd ethara-task-manager
```

### 2. Install dependencies

```bash
# Install root deps
npm install

# Install server deps
cd server && npm install

# Install client deps
cd ../client && npm install
```

### 3. Configure environment variables

**Server** — copy and fill in `server/.env`:
```bash
cp server/.env.example server/.env
```

```env
DATABASE_URL="postgresql://user:password@localhost:5432/ethara_tasks"
JWT_SECRET="your-super-secret-jwt-key"
JWT_REFRESH_SECRET="your-super-secret-refresh-key"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"
CLIENT_URL="http://localhost:5173"
PORT=3001
NODE_ENV="development"
```

**Client** — copy and fill in `client/.env`:
```bash
cp client/.env.example client/.env
```

```env
VITE_API_URL=http://localhost:3001
```

### 4. Set up the database

```bash
cd server

# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init

# Seed with demo data
node prisma/seed.js
```

### 5. Start development servers

```bash
# From the root directory — starts both client and server
npm run dev

# Or separately:
cd server && npm run dev   # http://localhost:3001
cd client && npm run dev   # http://localhost:5173
```

---

## Demo Credentials (after seeding)

| Email | Password | Role |
|---|---|---|
| alice@ethara.ai | Password123 | Admin |
| bob@ethara.ai | Password123 | Member |

---

## API Documentation

### Base URL
```
http://localhost:3001/api
```

### Response Shape
All responses follow this structure:
```json
{
  "success": true,
  "message": "Success",
  "data": { ... }
}
```

### Endpoints

#### Auth (public)
| Method | Path | Description |
|---|---|---|
| POST | `/auth/signup` | Register a new user |
| POST | `/auth/login` | Login and receive tokens |
| POST | `/auth/refresh` | Refresh access token |
| POST | `/auth/logout` | Invalidate refresh token |

**Signup body:**
```json
{
  "name": "Jane Smith",
  "email": "jane@ethara.ai",
  "password": "Password123"
}
```

**Login body:**
```json
{
  "email": "jane@ethara.ai",
  "password": "Password123"
}
```

#### Users (authenticated)
| Method | Path | Description |
|---|---|---|
| GET | `/users/me` | Get current user profile |
| GET | `/users` | List all users (ADMIN only) |

#### Projects (authenticated)
| Method | Path | Description |
|---|---|---|
| POST | `/projects` | Create a project |
| GET | `/projects` | List my projects |
| GET | `/projects/:id` | Get project detail + members |
| PUT | `/projects/:id` | Update project (project ADMIN) |
| DELETE | `/projects/:id` | Delete project (project ADMIN) |
| POST | `/projects/:id/members` | Add member by email (project ADMIN) |
| DELETE | `/projects/:id/members/:uid` | Remove member (project ADMIN) |

**Create project body:**
```json
{
  "name": "My Project",
  "description": "Optional description"
}
```

**Add member body:**
```json
{
  "email": "colleague@ethara.ai",
  "role": "MEMBER"
}
```

#### Tasks (authenticated, project members only)
| Method | Path | Description |
|---|---|---|
| POST | `/projects/:id/tasks` | Create task (ADMIN only) |
| GET | `/projects/:id/tasks` | List tasks with filters |
| GET | `/projects/:id/tasks/:taskId` | Get task detail |
| PUT | `/projects/:id/tasks/:taskId` | Update task |
| DELETE | `/projects/:id/tasks/:taskId` | Delete task (ADMIN only) |

**Task filters (query params):**
```
?status=TODO|IN_PROGRESS|DONE
?priority=LOW|MEDIUM|HIGH
?assigneeId=<uuid>
?sortBy=createdAt|dueDate|priority|status
?order=asc|desc
```

**Create/update task body:**
```json
{
  "title": "Task title",
  "description": "Optional description",
  "status": "TODO",
  "priority": "HIGH",
  "dueDate": "2025-12-31",
  "assigneeId": "uuid-of-member"
}
```

#### Dashboard (authenticated)
| Method | Path | Description |
|---|---|---|
| GET | `/dashboard` | Get dashboard summary data |

#### Health
| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | Service health check |

---

## Role-Based Access Control

| Action | Project ADMIN | Project MEMBER |
|---|:---:|:---:|
| Create/delete project | ✅ | ❌ |
| Add/remove members | ✅ | ❌ |
| Create/delete tasks | ✅ | ❌ |
| Update any task | ✅ | ❌ |
| Update own assigned task | ✅ | ✅ |
| View project & tasks | ✅ | ✅ |

---

## Deployment

### Backend — Railway

1. Create a new Railway project and add a **PostgreSQL** database addon
2. Create a new service pointing to the `server/` directory
3. Set environment variables in Railway:
   ```
   DATABASE_URL        (auto-set by Railway Postgres addon)
   JWT_SECRET
   JWT_REFRESH_SECRET
   JWT_EXPIRES_IN=15m
   JWT_REFRESH_EXPIRES_IN=7d
   CLIENT_URL=https://your-vercel-app.vercel.app
   NODE_ENV=production
   ```
4. The `railway.toml` is pre-configured to run migrations on deploy

### Frontend — Vercel

1. Import the repo into Vercel, set root directory to `client/`
2. Set environment variable:
   ```
   VITE_API_URL=https://your-railway-backend.railway.app
   ```
3. Deploy — Vercel auto-detects Vite

---

## Validation Rules

| Field | Rules |
|---|---|
| `name` (user) | min 2 chars |
| `email` | valid email format |
| `password` | min 8 chars, 1 uppercase, 1 number |
| `name` (project) | min 3, max 100 chars |
| `description` (project) | max 500 chars (optional) |
| `title` (task) | required, max 200 chars |
| `status` | TODO, IN_PROGRESS, DONE |
| `priority` | LOW, MEDIUM, HIGH |
| `dueDate` | valid ISO date |

---

## Known Limitations / Future Improvements

- **Real-time updates** — Add WebSocket support (Socket.io) for live task updates across team members
- **File attachments** — Allow file uploads on tasks (S3/Cloudflare R2)
- **Comments** — Task comment threads for team discussion
- **Notifications** — Email/push notifications for assignments and due dates
- **Activity log** — Full audit trail of all changes per project
- **Kanban board view** — Drag-and-drop board in addition to table view
- **Time tracking** — Log hours spent on tasks
- **OAuth** — Google / GitHub login
- **Team workspaces** — Multi-tenant organization support

---

## License

MIT — Built for ethara.ai
