# AttendX Admin Panel — React Frontend

A full-featured React admin dashboard for the AttendX BLE + GPS University Attendance System.

---

## Project Structure

```
attendx-admin/
├── public/
│   └── index.html
├── src/
│   ├── api/
│   │   ├── client.js          # Axios instance with auth interceptors
│   │   └── services.js        # All API service functions
│   ├── components/
│   │   ├── common/
│   │   │   ├── index.jsx      # Reusable UI components
│   │   │   └── ProtectedRoute.jsx
│   │   └── layout/
│   │       ├── Layout.jsx     # Main app shell (topbar + outlet)
│   │       └── Sidebar.jsx    # Navigation sidebar
│   ├── context/
│   │   └── AuthContext.jsx    # Global auth state + login/logout
│   ├── pages/
│   │   ├── LoginPage.jsx
│   │   ├── DashboardPage.jsx
│   │   ├── StudentsPage.jsx
│   │   ├── TeachersPage.jsx
│   │   ├── AcademicPage.jsx       # Departments / Branches / Semesters / Sections
│   │   ├── CoursesPage.jsx        # Subjects / Course Offerings / Enrollments
│   │   ├── ClassroomsPage.jsx     # Classrooms + BLE Beacons
│   │   ├── DevicesPage.jsx        # Device Approvals
│   │   ├── ReportsPage.jsx        # Attendance analytics + CSV export
│   │   └── LettersPage.jsx        # Custom & auto-send letters
│   ├── App.jsx                # Routes definition
│   ├── index.js               # React entry point
│   └── index.css              # Global styles
├── .env                       # Environment variables
└── package.json
```

---

## Setup Instructions

### 1. Install dependencies

```bash
cd attendx-admin
npm install
```

### 2. Configure your backend URL

Edit `.env`:

```env
REACT_APP_API_URL=http://localhost:5000/api/v1
```

Change the URL to wherever your backend is running.

### 3. Configure CORS on your backend

In your backend `.env`, set:

```env
ALLOWED_ORIGINS=http://localhost:3000
```

Or for production:

```env
ALLOWED_ORIGINS=https://your-admin-domain.com
```

### 4. Start the app

```bash
npm start
```

The app runs on **http://localhost:3000**

---

## Pages & Features

| Page | Route | API Endpoints Used |
|------|-------|-------------------|
| Login | `/login` | `POST /auth/admin/login` |
| Dashboard | `/` | `GET /admin/reports/department-attendance`, `GET /admin/reports/student-attendance`, `GET /admin/devices/pending` |
| Students | `/students` | `GET/POST/DELETE /admin/students` |
| Teachers | `/teachers` | `GET/POST/DELETE /admin/teachers` |
| Academic Structure | `/academic` | Departments, Branches, Semesters, Sections |
| Subjects & Courses | `/courses` | Subjects, Course Offerings, Enrollments |
| Classrooms & Beacons | `/classrooms` | `GET/POST/DELETE /admin/classrooms`, `GET/POST/DELETE /admin/beacons` |
| Device Approvals | `/devices` | `GET /admin/devices/pending`, `POST /admin/devices/:id/approve`, `POST /admin/devices/:id/reject` |
| Reports | `/reports` | `GET /admin/reports/student-attendance`, CSV export |
| Letters & Notices | `/letters` | Uses reports API + simulated send |

---

## Authentication

- Login stores the JWT token in `localStorage` under key `token`
- All API requests automatically attach `Authorization: Bearer <token>` header via axios interceptor
- On 401 response, user is automatically redirected to `/login`
- Protected routes check auth state before rendering

---

## Connecting Letters to a Real Email/SMS Service

The Letters page currently simulates sending. To connect to a real service:

1. Add a letter/notification endpoint to your backend (e.g. `POST /api/v1/admin/notifications`)
2. In `src/pages/LettersPage.jsx`, replace the `await new Promise(...)` simulation in `handleSend` and `handleAutoSend` with a real API call:

```js
import api from "../api/client";

// In handleSend:
await api.post("/admin/notifications", {
  recipients: sendTo === "student" ? [studentName] : "all-low",
  subject,
  body,
  threshold,
});

// In handleAutoSend:
await api.post("/admin/notifications/bulk", { threshold });
```

---

## Build for Production

```bash
npm run build
```

The `build/` folder can be served with any static file server (nginx, Vercel, Netlify, etc.).

---

## Tech Stack

- **React 18** — UI
- **React Router v6** — Client-side routing
- **Axios** — HTTP client with interceptors
- **react-hot-toast** — Notifications
- **DM Sans + DM Mono** — Typography
- **Pure CSS** — No UI library dependency
