# AttendX — Full Stack Attendance Management System

A production-ready MERN stack application for managing student attendance across three roles: **Admin**, **Teacher**, and **Student**.

---

## 🚀 Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React 18 + React Router DOM 6       |
| Backend    | Node.js + Express.js (MVC)          |
| Database   | MongoDB + Mongoose                  |
| Auth       | JWT + bcryptjs                      |
| HTTP       | Axios                               |
| Styling    | Custom CSS (dark theme, responsive) |
| Dev Server | Vite                                |

---

## 📁 Project Structure

```
attendance-management-system/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js      # Login, register, profile
│   │   ├── adminController.js     # Admin CRUD + reports
│   │   ├── teacherController.js   # Teacher dashboard + students
│   │   ├── studentController.js   # Student dashboard
│   │   ├── subjectController.js   # Subject CRUD
│   │   └── attendanceController.js# Mark, update, report
│   ├── middlewares/
│   │   ├── auth.js                # JWT protect + role authorize
│   │   └── validate.js            # express-validator helper
│   ├── models/
│   │   ├── User.js                # Admin / Teacher / Student
│   │   ├── Subject.js             # Course subjects
│   │   └── Attendance.js          # Daily attendance records
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── adminRoutes.js
│   │   ├── teacherRoutes.js
│   │   ├── studentRoutes.js
│   │   ├── subjectRoutes.js
│   │   └── attendanceRoutes.js
│   ├── seed.js                    # Default data seeder
│   ├── server.js                  # Express app entry
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── context/
    │   │   ├── AuthContext.jsx    # Auth state + JWT storage
    │   │   └── ToastContext.jsx   # Global toast notifications
    │   ├── layouts/
    │   │   └── DashboardLayout.jsx# Sidebar + topbar shell
    │   ├── pages/
    │   │   ├── auth/
    │   │   │   ├── LoginPage.jsx
    │   │   │   └── RegisterPage.jsx
    │   │   ├── admin/
    │   │   │   ├── AdminDashboard.jsx
    │   │   │   ├── ManageTeachers.jsx
    │   │   │   ├── ManageStudents.jsx
    │   │   │   ├── ManageSubjects.jsx
    │   │   │   └── AdminReports.jsx
    │   │   ├── teacher/
    │   │   │   ├── TeacherDashboard.jsx
    │   │   │   ├── MarkAttendance.jsx
    │   │   │   └── TeacherReports.jsx
    │   │   └── student/
    │   │       ├── StudentDashboard.jsx
    │   │       ├── MyAttendance.jsx
    │   │       └── StudentProfile.jsx
    │   ├── services/
    │   │   └── api.js             # Axios instance + interceptors
    │   ├── styles/
    │   │   └── global.css         # Full design system CSS
    │   ├── App.jsx                # Router + protected routes
    │   └── main.jsx
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## ⚙️ Installation & Setup

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- npm or yarn

---

### 1. Clone the repository

```bash
git clone https://github.com/your-repo/attendance-management-system.git
cd attendance-management-system
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/attendance_db
JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_EXPIRE=7d
NODE_ENV=development
```

```bash
# Seed default data (admin + teacher + subjects)
node seed.js

# Start development server
npm run dev
```

Backend runs on: `http://localhost:5000`

---

### 3. Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

Frontend runs on: `http://localhost:3000`

> Vite proxies `/api` → `http://localhost:5000` automatically.

---

## 🔐 Default Login Credentials

| Role    | Email                  | Password    |
|---------|------------------------|-------------|
| Admin   | admin@school.com       | admin123    |
| Teacher | teacher@school.com     | teacher123  |
| Student | Register via /register | (your own)  |

---

## 📡 API Reference

### Auth
| Method | Endpoint                   | Access  |
|--------|----------------------------|---------|
| POST   | /api/auth/login            | Public  |
| POST   | /api/auth/register         | Public  |
| GET    | /api/auth/me               | Private |
| PUT    | /api/auth/profile          | Private |
| PUT    | /api/auth/change-password  | Private |

### Admin
| Method | Endpoint                        | Access |
|--------|---------------------------------|--------|
| GET    | /api/admin/dashboard            | Admin  |
| GET    | /api/admin/teachers             | Admin  |
| POST   | /api/admin/teachers             | Admin  |
| PUT    | /api/admin/teachers/:id         | Admin  |
| DELETE | /api/admin/teachers/:id         | Admin  |
| GET    | /api/admin/students             | Admin  |
| POST   | /api/admin/students             | Admin  |
| PUT    | /api/admin/students/:id         | Admin  |
| DELETE | /api/admin/students/:id         | Admin  |
| GET    | /api/admin/attendance-report    | Admin  |

### Subjects
| Method | Endpoint          | Access       |
|--------|-------------------|--------------|
| GET    | /api/subjects     | All roles    |
| POST   | /api/subjects     | Admin        |
| PUT    | /api/subjects/:id | Admin        |
| DELETE | /api/subjects/:id | Admin        |

### Attendance
| Method | Endpoint                             | Access          |
|--------|--------------------------------------|-----------------|
| POST   | /api/attendance/mark                 | Teacher, Admin  |
| GET    | /api/attendance/my                   | Student         |
| GET    | /api/attendance/subject/:id          | Teacher, Admin  |
| GET    | /api/attendance/report/:subjectId    | Teacher, Admin  |
| PUT    | /api/attendance/:id                  | Teacher, Admin  |

---

## 🗄️ Database Models

### User
```js
{ name, email, password, role: ['admin','teacher','student'],
  department, semester, rollNumber, phone, isActive }
```

### Subject
```js
{ subjectName, subjectCode, department, semester, teacherId, credits, isActive }
```

### Attendance
```js
{ studentId, subjectId, date, status: ['Present','Absent'],
  markedBy, remarks }
// Unique index: (studentId, subjectId, date)
```

---

## ✨ Features

### Admin
- Dashboard with system-wide stats
- Full CRUD for Teachers, Students, Subjects
- Assign teachers to subjects
- Filter attendance reports by subject, department, date range

### Teacher
- View assigned subjects
- Mark bulk attendance (Present/Absent per student)
- Update existing attendance records
- View per-subject attendance reports with percentages

### Student
- Register and login
- View overall attendance percentage with visual meter
- Subject-wise breakdown with progress bars
- Full attendance history
- Edit profile and change password

---

## 🏗️ Production Build

```bash
# Frontend
cd frontend
npm run build

# Serve with Node (add static serving to server.js)
# Or deploy frontend to Vercel / Netlify
# Deploy backend to Railway / Render / EC2
```

---

## 🔒 Security Features
- Passwords hashed with bcrypt (salt rounds: 10)
- JWT tokens with configurable expiry
- Role-based route protection on both frontend and backend
- Duplicate attendance prevention via compound DB index
- Token auto-refresh via Axios interceptors
- Inactive account blocking

---

## 📝 License
MIT
