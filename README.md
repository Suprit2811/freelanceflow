# FreelanceFlow 🚀

A full-stack freelancer marketplace platform built with React, Node.js, and PostgreSQL. Features role-based access control, project management, a bid system, Kanban task boards, and real-time dashboards.

![Tech Stack](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black&style=flat-square)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=node.js&logoColor=white&style=flat-square)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white&style=flat-square)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white&style=flat-square)

---

## ✨ Features

### Three-Role System
- **Clients** — Post projects, review bids, manage tasks, hire freelancers
- **Freelancers** — Browse projects, submit bids, complete tasks, build portfolio
- **Admins** — Platform-wide analytics, user management, project oversight

### Core Functionality
- 🔐 JWT authentication with refresh tokens (httpOnly cookies)
- 📋 Multi-step project posting with validation
- 💰 Bidding system with accept/reject workflow
- 📊 Kanban task board with drag-style status transitions
- ⭐ Review & rating system (one review per project per user)
- 🔔 Notification system with real-time unread count
- 📈 Role-based dashboards with interactive charts (Recharts)
- 👤 User profiles with portfolio and skills showcase
- 🔍 Advanced search and filtering for projects and freelancers
- 📱 Fully responsive design (mobile, tablet, desktop)

### Visual Polish
- Custom color system with brand palette
- Micro-animations (fade-in, scale-in, count-up)
- Skeleton loading states
- Custom scrollbars and glassmorphism effects
- Password strength indicator
- Toast notifications

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| React 19 | UI framework |
| Vite | Build tool |
| Tailwind CSS | Styling |
| React Router 7 | Client-side routing |
| Axios | HTTP client |
| Recharts | Charts & data viz |
| Lucide React | Icon library |
| React Hot Toast | Toast notifications |

### Backend
| Technology | Purpose |
|---|---|
| Node.js + Express | API server |
| PostgreSQL | Database |
| Sequelize | ORM |
| JSON Web Tokens | Authentication |
| bcryptjs | Password hashing |
| express-validator | Input validation |
| helmet | Security headers |
| express-rate-limit | Rate limiting |
| morgan | Request logging |

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** v18 or higher
- **PostgreSQL** v14 or higher
- **npm** v9 or higher

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/freelanceflow.git
cd freelanceflow
```

### 2. Setup Backend
```bash
cd backend
npm install
```

Create a `.env` file (or copy `.env.example`):
```env
PORT=5000
NODE_ENV=development
DATABASE_URL=postgres://username:password@localhost:5432/freelanceflow
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_REFRESH_SECRET=your-refresh-secret-key-change-this
JWT_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d
FRONTEND_URL=http://localhost:5173
```

Create the database and seed it:
```bash
# Create the database in psql
psql -U postgres -c "CREATE DATABASE freelanceflow;"

# Seed with demo data
node utils/seed.js

# Start the development server
npm run dev
```

### 3. Setup Frontend
```bash
cd frontend
npm install
```

Create a `.env` file:
```env
VITE_API_URL=http://localhost:5000/api
```

Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

---

## 🧑‍💻 Demo Accounts

| Role | Email | Password |
|---|---|---|
| Client | client@demo.com | Demo@123 |
| Freelancer | freelancer@demo.com | Demo@123 |
| Admin | admin@demo.com | Demo@123 |
| Client 2 | james@demo.com | Demo@123 |
| Freelancer 2 | maria@demo.com | Demo@123 |
| Freelancer 3 | priya@demo.com | Demo@123 |

---

## 📡 API Documentation

**Base URL:** `http://localhost:5000/api`

### Auth Routes
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/auth/register` | Register new user | No |
| POST | `/auth/login` | Login | No |
| POST | `/auth/logout` | Logout | No |
| POST | `/auth/refresh-token` | Refresh access token | Cookie |
| GET | `/auth/me` | Get current user | Yes |
| PUT | `/auth/change-password` | Change password | Yes |
| POST | `/auth/deactivate` | Deactivate account | Yes |

### Project Routes
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/projects` | List all open projects (paginated) | No |
| GET | `/projects/:id` | Get single project | No |
| GET | `/projects/my` | Get client's projects | Client |
| POST | `/projects` | Create project | Client |
| PUT | `/projects/:id` | Update project | Owner |
| DELETE | `/projects/:id` | Delete project | Owner/Admin |
| GET | `/projects/:id/bids` | Get bids for project | Owner |
| POST | `/projects/:id/complete` | Mark project complete | Owner |
| POST | `/projects/:id/cancel` | Cancel project | Owner |

### Bid Routes
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/bids/my` | Get freelancer's bids | Freelancer |
| POST | `/bids/:projectId` | Submit bid | Freelancer |
| PUT | `/bids/:id` | Update bid | Owner |
| DELETE | `/bids/:id` | Withdraw bid | Owner |
| POST | `/bids/:id/accept` | Accept bid | Project Owner |
| POST | `/bids/:id/reject` | Reject bid | Project Owner |

### Task Routes
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/tasks/project/:projectId` | Get project tasks | Yes |
| POST | `/tasks/project/:projectId` | Create task | Client |
| PUT | `/tasks/:id` | Update task | Yes |
| PUT | `/tasks/:id/status` | Update task status | Yes |
| DELETE | `/tasks/:id` | Delete task | Client |

### Review Routes
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/reviews` | Submit review | Yes |
| GET | `/reviews/user/:userId` | Get user's reviews | No |
| GET | `/reviews/project/:projectId` | Get project reviews | No |

### Notification Routes
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/notifications` | Get notifications | Yes |
| GET | `/notifications/unread-count` | Get unread count | Yes |
| PUT | `/notifications/read-all` | Mark all as read | Yes |
| PUT | `/notifications/:id/read` | Mark one as read | Yes |
| DELETE | `/notifications/clear-all` | Clear all notifications | Yes |
| DELETE | `/notifications/:id` | Delete notification | Yes |

### User Routes
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/users/profile/:id` | Get user profile | No |
| PUT | `/users/profile` | Update own profile | Yes |
| PUT | `/users/avatar` | Update avatar | Yes |
| GET | `/users/freelancers` | Browse freelancers | No |

### Admin Routes
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/admin/stats` | Platform statistics | Admin |
| GET | `/admin/users` | List all users | Admin |
| PUT | `/admin/users/:id/toggle` | Toggle user active | Admin |
| DELETE | `/admin/users/:id` | Delete user | Admin |
| GET | `/admin/projects` | List all projects | Admin |
| PUT | `/admin/projects/:id/status` | Force status change | Admin |

---

## 📁 Folder Structure

```
freelanceflow/
├── backend/
│   ├── config/         # Database configuration
│   ├── controllers/    # Route handlers (auth, project, bid, task, review, notification, user, admin)
│   ├── middleware/      # Auth, role guards, error handler
│   ├── models/         # Sequelize models (User, Project, Bid, Task, Review, Notification)
│   ├── routes/         # Express route definitions
│   ├── utils/          # JWT helpers, pagination, notifications, seed
│   ├── validators/     # express-validator schemas
│   ├── server.js       # Entry point
│   └── .env            # Environment variables
├── frontend/
│   ├── src/
│   │   ├── api/        # Axios instance + API service wrappers
│   │   ├── components/ # Reusable UI components + layout
│   │   ├── context/    # AuthContext provider
│   │   ├── hooks/      # Custom React hooks
│   │   ├── pages/      # Route pages (client/, freelancer/, admin/)
│   │   ├── App.jsx     # Root component with routing
│   │   ├── main.jsx    # Entry point
│   │   └── index.css   # Global styles
│   ├── tailwind.config.js
│   └── vite.config.js
└── README.md
```

---

## 🔒 Security

- Passwords hashed with bcryptjs (12 rounds)
- JWT access tokens (15 min) + refresh tokens (7 days) in httpOnly cookies
- Helmet security headers
- CORS restricted to frontend origin
- Rate limiting on auth routes (10 req / 15 min)
- Global rate limiting (1000 req / 15 min)
- Input validation on all endpoints
- Role-based access control on all protected routes
- Passwords never returned in API responses

---

## 📄 License

MIT License — feel free to use this project as a starting point for your own marketplace.
