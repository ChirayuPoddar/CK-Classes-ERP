# Blueprint & Architecture: C.K. Classes Coaching ERP

This implementation plan outlines the high-level system architecture, directory layouts, database patterns, and component taxonomies for the commercial-grade **C.K. Classes** platform. 

---

## User Review Required

> [!IMPORTANT]
> Since this is a production-bound, commercial ERP, we will isolate the codebase into a clean monorepo structure containing two primary root directories: `/client` (Vite + React) and `/server` (Node + Express). 

> [!IMPORTANT]
> To support five distinct user roles (Public, Admin, Teacher, Student, Parent), we will implement a robust Role-Based Access Control (RBAC) middleware in the backend and custom Route Guards in the frontend.

---

## Open Questions

> [!NOTE]
> None at this stage. We are waiting for your signal to start the first module.

---

## Proposed System Architecture

### 1. Monorepo Directory Layout
```text
ck-classes/
├── client/                 # Vite Frontend
│   ├── public/
│   ├── src/
│   │   ├── assets/         # Images, global media
│   │   ├── components/     # Reusable UI Elements (Button, Input, Table, Card, etc.)
│   │   │   └── ui/         # Atom-level primitive components (Tailwind + Framer Motion)
│   │   ├── contexts/       # React Contexts (Auth, Theme, Socket)
│   │   ├── hooks/          # Custom hooks (useAuth, useSocket, useWindowSize)
│   │   ├── layouts/        # Page layouts (AdminLayout, PortalLayout, AuthLayout, PublicLayout)
│   │   ├── pages/          # Page views grouped by modules
│   │   │   ├── admin/
│   │   │   ├── student/
│   │   │   ├── parent/
│   │   │   ├── teacher/
│   │   │   └── public/
│   │   ├── services/       # API integration layers (Axios instances, endpoints)
│   │   ├── utils/          # Pure utility functions (date formatters, validators)
│   │   ├── App.jsx         # Routes, TanStack Query provider setup
│   │   ├── index.css       # Tailwind directives & design system variables
│   │   └── main.jsx
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── server/                 # Express Backend
│   ├── src/
│   │   ├── config/         # MongoDB, Cloudinary, Nodemailer, Socket.io setups
│   │   ├── controllers/    # Route controllers (Request/Response logic)
│   │   ├── middlewares/    # Auth guards, role-validation, error-handlers
│   │   ├── models/         # Mongoose Schemas (User, Course, Attendance, Homework, etc.)
│   │   ├── routes/         # Express Router routes grouped by modules
│   │   ├── services/       # Business logic operations (Email dispatch, Cloudinary uploads)
│   │   ├── utils/          # Helpers (JWT generators, custom error creators)
│   │   └── app.js          # App setup & middleware registration
│   ├── server.js           # Server listener & Socket.io mounting
│   └── package.json
```

---

### 2. State Management & API Query Layer
- **Client Cache State:** Handled globally by **TanStack Query (React Query)** to handle caching, background refetching, and mutations.
- **Local/UI State:** Standard `useState` / `useReducer` for clean local control.
- **Form State:** Form control managed through **React Hook Form** integrated with **Zod** schema validations to ensure frontend type-safety and immediate feedback.
- **Global Context:** Auth state cached inside `AuthContext` to persist sessions via secure, HTTP-only JWT cookies.

---

### 3. Core Database Models (Mongoose Schemas Outline)
To establish database integrity and support relational tracking within MongoDB, we will establish these primary schemas:
- **User Schema:** Tracks `username`, `email`, `password` (hashed), `role` (`'admin' | 'teacher' | 'student' | 'parent'`), `profilePicture` (Cloudinary URL), and status flags.
- **Student Profile Schema:** Extends User Schema for students; links to `batches`, `attendanceRecords`, `feeReceipts`, and `parentDetails`.
- **Parent Profile Schema:** Links to children (`studentIds`), tracks emergency contacts.
- **Course / Batch Schema:** Standardizes class timings, subjects, assigned teacher, and fees structures.
- **Attendance Schema:** Records student attendances, dates, batches, and remark logs.
- **Homework Schema:** Files submissions, attachments (Cloudinary), grades, deadlines, and batch links.

---

### 4. Code Standards & Patterns
- **Tailwind CSS Style Conventions:** Use explicit CSS variable semantic classes mapping to the established Royal Blue (`#2563EB`) and Orange (`#EA580C`) themes.
- **Framer Motion Transitions:** Consistent motion curves (`easeOut` or `spring`) for sidebars, modal entries, layout transitions, and list mutations.
- **Zod Validations:** Shared validation schemas for both client-side forms and server-side route inputs.
- **Error Handling:** Centralized Express error handler to catch all async route failures and return clean, typed JSON responses to the frontend.
