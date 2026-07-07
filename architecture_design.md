# C.K. Classes — Enterprise System Architecture Spec
**Lead Architect Blueprint** • *Production-Ready Scalable Architecture*

This document outlines the complete architectural blueprints, folder hierarchies, data models, validation strategies, and system flows for the commercial **C.K. Classes** platform.

---

## User Review Required

> [!IMPORTANT]
> **Authentication Vector:** We will utilize JWTs stored in secure, `httpOnly`, `sameSite: strict`, and `secure` HTTP cookies to prevent XSS (Cross-Site Scripting) and CSRF (Cross-Site Request Forgery) attacks. 
> 
> **Database Scaling:** Database queries will utilize Mongoose indexing on fields frequently used in filters, such as `studentId`, `batchId`, and `date` for performance scaling.

---

## 1. Directory Structure Specifications

### Frontend Directory Structure (`/client`)

```text
client/
├── public/                 # Static public assets (Favicons, manifest.json, robots.txt)
└── src/
    ├── assets/             # Global media files, raw logos, icons (un-compiled assets)
    ├── components/         # Reusable presentation and functional components
    │   ├── ui/             # Primitive design components (Buttons, Inputs, Badges, etc.)
    │   ├── common/         # Layout-independent compounds (Modal, Dialog, Card, Drawer)
    │   └── forms/          # Controlled form wrappers (LoginForm, HomeworkSubmitForm)
    ├── contexts/           # React Context Providers for global scoped data
    ├── hooks/              # Custom reusable React hooks for business and UI logic
    ├── layouts/            # Page layouts representing different routing shell styles
    ├── pages/              # Routed pages grouped by system modules/roles
    │   ├── public/         # Landing, About, Courses, Contact pages
    │   ├── auth/           # Login, Forgot Password, Reset Password
    │   ├── admin/          # Management dashboards (Student, Teacher, Fees, Reports)
    │   ├── teacher/        # Portal pages (Homework post, Attendance sheet, Submissions)
    │   └── student/        # Student pages (Timetable, Homework log, Fee history)
    ├── router/             # Routing engine config, guards, and lazy-loading boundaries
    ├── services/           # Network request services and client API adapters
    ├── styles/             # Global CSS templates, fonts, Tailwind overrides
    ├── utils/              # Helper utilities, text formatters, math calculators
    └── main.jsx            # React root mount and service provider wrapping
```

#### Directory Design Rationale (Frontend)
- **`components/ui`**: Highly reusable atomic elements. They must remain logic-free and represent purely layout and interaction behaviors.
- **`components/common`**: Compound components built using primitives (e.g., a modal box) to minimize redundancy.
- **`contexts`**: Global state containers that avoid deep prop-drilling for context domains like auth, real-time alerts, and theme selectors.
- **`layouts`**: Route wrappers containing sidebars and headers. Keeping them separate prevents page re-renders during route swaps within the same panel.
- **`pages`**: Strictly structural endpoints mapped to React Router. They compose business logic from `hooks` and display data using `components`.
- **`services`**: Network abstraction layer. Prevents direct HTTP requests in React components, allowing endpoints to change without modifying the UI layer.

---

### Backend Directory Structure (`/server`)

```text
server/
├── src/
│   ├── config/             # DB, Mailer, Socket.io, and Cloudinary instantiations
│   ├── controllers/        # Request handlers. Extracts parameters, delegates to services
│   ├── middlewares/        # Express request interrupters (Auth, validation, error handler)
│   ├── models/             # Mongoose schemas and entity model wrappers
│   ├── routes/             # API route endpoint mappings grouped by system module
│   ├── services/           # Heavy lifting business operations (e.g., Cloudinary upload helper)
│   ├── utils/              # Helper methods (tokens, validators, formatters)
│   └── app.js              # Express app instantiation and middleware mapping
├── .env.example            # Environment configurations list template
├── package.json
└── server.js               # Web server wrapper and Socket.io server mount
```

#### Directory Design Rationale (Backend)
- **`config`**: Keeps system setups isolated. Keeps main code readable without setup boilerplate for MongoDB, Socket.io, or Cloudinary.
- **`controllers`**: Entry point for HTTP requests. They parse headers/queries, call backend services, and return status codes and payloads. No direct database queries are run here.
- **`services`**: Domain-specific logic. Reusable operations like sending emails, processing fees, or updating user states belong here. This isolates controllers from DB changes.
- **`middlewares`**: Reusable validation steps. Verifies incoming requests before they reach controllers, handling auth checks, inputs, and rate-limiting.

---

## 2. Database Collections (Mongoose Schema Architecture)

To support the commercial needs of the platform, the database schema design uses structural typing, index configurations, and relationship mapping.

```mermaid
erDiagram
    USER ||--o| STUDENT_PROFILE : has
    USER ||--o| TEACHER_PROFILE : has
    USER ||--o| PARENT_PROFILE : has
    BATCH ||--o{ STUDENT_PROFILE : contains
    BATCH ||--|| TEACHER_PROFILE : managed_by
    ATTENDANCE }|--|| BATCH : tracked_under
    ATTENDANCE }|--|| STUDENT_PROFILE : logs
    HOMEWORK }|--|| BATCH : assigned_to
    SUBMISSION }|--|| HOMEWORK : answers
    SUBMISSION }|--|| STUDENT_PROFILE : submitted_by
    FEE_RECORD }|--|| STUDENT_PROFILE : bills
```

### 1. `users` Collection
Stores authentication details and base account attributes.
```javascript
{
  _id: ObjectId,
  email: { type: String, unique: true, index: true },
  passwordHash: { type: String },
  role: { type: String, enum: ['admin', 'teacher', 'student', 'parent'] },
  firstName: { type: String },
  lastName: { type: String },
  profilePicture: { type: String }, // Cloudinary URL
  isActive: { type: Boolean, default: true },
  createdAt: Date,
  updatedAt: Date
}
```

### 2. `student_profiles` Collection
Maintains student-specific information.
```javascript
{
  _id: ObjectId,
  userId: { type: ObjectId, ref: 'User', unique: true, index: true },
  enrollmentNumber: { type: String, unique: true, index: true },
  batchId: { type: ObjectId, ref: 'Batch', index: true },
  parentId: { type: ObjectId, ref: 'ParentProfile', index: true },
  grade: { type: String }, // e.g. "Class 12 Science"
  joiningDate: { type: Date }
}
```

### 3. `teacher_profiles` Collection
Maintains teacher-specific records.
```javascript
{
  _id: ObjectId,
  userId: { type: ObjectId, ref: 'User', unique: true, index: true },
  qualification: { type: String },
  subjects: [{ type: String }],
  bio: { type: String },
  joiningDate: { type: Date }
}
```

### 4. `parent_profiles` Collection
Links parents to their children.
```javascript
{
  _id: ObjectId,
  userId: { type: ObjectId, ref: 'User', unique: true, index: true },
  children: [{ type: ObjectId, ref: 'StudentProfile' }],
  emergencyContact: { type: String }
}
```

### 5. `batches` Collection
Organizes classroom schedules and teachers.
```javascript
{
  _id: ObjectId,
  name: { type: String }, // e.g., "XII Science - Batch A"
  course: { type: String },
  teacherId: { type: ObjectId, ref: 'TeacherProfile', index: true },
  schedule: [{
    dayOfWeek: { type: String }, // e.g. "Monday"
    startTime: { type: String }, // e.g. "14:00"
    endTime: { type: String }
  }]
}
```

### 6. `attendance` Collection
Monitors daily attendance logs.
```javascript
{
  _id: ObjectId,
  batchId: { type: ObjectId, ref: 'Batch', index: true },
  studentId: { type: ObjectId, ref: 'StudentProfile', index: true },
  date: { type: Date, index: true },
  status: { type: String, enum: ['present', 'absent', 'late', 'excused'] },
  markedBy: { type: ObjectId, ref: 'User' }
}
```

### 7. `homework` Collection
Tracks teacher-assigned homework.
```javascript
{
  _id: ObjectId,
  batchId: { type: ObjectId, ref: 'Batch', index: true },
  title: { type: String },
  description: { type: String },
  attachmentUrl: { type: String }, // Cloudinary URL
  dueDate: { type: Date, index: true },
  assignedBy: { type: ObjectId, ref: 'TeacherProfile' },
  createdAt: Date
}
```

### 8. `homework_submissions` Collection
Tracks student homework submissions and grades.
```javascript
{
  _id: ObjectId,
  homeworkId: { type: ObjectId, ref: 'Homework', index: true },
  studentId: { type: ObjectId, ref: 'StudentProfile', index: true },
  submissionText: { type: String },
  fileUrl: { type: String }, // Cloudinary URL
  submittedAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['submitted', 'graded', 'late'], default: 'submitted' },
  grade: { type: String }, // e.g., "A", "Pass"
  feedback: { type: String }
}
```

### 9. `fee_records` Collection
Manages student tuition and billing records.
```javascript
{
  _id: ObjectId,
  studentId: { type: ObjectId, ref: 'StudentProfile', index: true },
  amountDue: { type: Number },
  amountPaid: { type: Number },
  dueDate: { type: Date },
  status: { type: String, enum: ['paid', 'partial', 'unpaid'], index: true },
  transactions: [{
    transactionId: { type: String },
    amount: { type: Number },
    paymentMethod: { type: String },
    paidAt: { type: Date }
  }]
}
```

### 10. `announcements` Collection
Handles institutional announcements.
```javascript
{
  _id: ObjectId,
  title: { type: String },
  content: { type: String },
  targetRoles: [{ type: String, enum: ['all', 'teacher', 'student', 'parent'] }],
  createdBy: { type: ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
}
```

---

## 3. API Route Structure

All API routes are versioned under `/api/v1`.

| Prefix | Method | Endpoint | Target Middleware | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `/auth` | POST | `/login` | `validateBody(loginSchema)` | Authenticates user & issues HTTP-only JWT |
| `/auth` | POST | `/logout` | `verifyToken` | Clears local cookie state |
| `/auth` | GET | `/me` | `verifyToken` | Returns active user profile |
| `/admin` | POST | `/users` | `verifyToken`, `roleGuard(['admin'])` | Creates a new user profile |
| `/admin` | GET | `/reports/fees` | `verifyToken`, `roleGuard(['admin'])` | Returns aggregations of pending/paid tuition fees |
| `/batches` | GET | `/` | `verifyToken` | Returns available batches (filtered by user role) |
| `/batches` | POST | `/` | `verifyToken`, `roleGuard(['admin'])` | Declares a new batch schedule |
| `/attendance`| GET | `/batch/:id` | `verifyToken` | Fetches attendance logs for batch |
| `/attendance`| POST | `/` | `verifyToken`, `roleGuard(['admin', 'teacher'])`| Bulk creates class attendance logs |
| `/homework` | GET | `/batch/:id` | `verifyToken` | Fetches active assignments |
| `/homework` | POST | `/` | `verifyToken`, `roleGuard(['teacher'])` | Publishes a new assignment |
| `/homework` | POST | `/submit` | `verifyToken`, `roleGuard(['student'])` | Submits homework details |
| `/fees` | GET | `/student/:id` | `verifyToken`, `roleGuard(['admin', 'parent', 'student'])` | Fetches fee balances |

---

## 4. Reusable Component & Layout Architecture

We group UI components using atomic design principles:

### Atomic Breakdown
- **Atoms (`components/ui`)**: Text components, Buttons, Badges, Icons, Switches, Input fields, Avatar circles.
- **Molecules (`components/common`)**: Card wrappers, Form fields, Dropdown menus, Tab lists.
- **Organisms (`components/common`)**: Top navbar, Left sidebar, Table grids, Stat grid overlays, Calendar schedules.
- **Templates (`layouts`)**: Page setups that organize headers, sidebars, and main content areas.

### Layout Hierarchy

```text
       [Router Root / App]
                │
       ┌────────┴────────┐
[PublicLayout]    [AuthLayout]       [DashboardLayout]
   (Navbar)      (Glass Card)               │
   (Footer)                           ┌─────┴─────┐
                               [Sidebar]       [Main Shell]
                                                  │
                                            [Route Guard]
                                                  │
                                            ┌─────┼─────┐
                                         [Admin] [Teacher] [Student/Parent]
```

- **`PublicLayout`**: Main navbar with transparent headers and footer wrappers.
- **`AuthLayout`**: Responsive centered container, styled with an Apple-inspired backdrop blur card.
- **`DashboardLayout`**: Flexible flex layout containing the responsive sidebar (`260px` width) and the main content shell.
- **`Portal Guard`**: A wrapper to ensure users are redirected back to login if they attempt to access dashboards without an active, authorized session.

---

## 5. Contexts & Custom Hooks

### Core React Contexts
1. **`AuthContext`**: Manages auth status. Intercepts router changes, queries the `/me` endpoint, and provides properties like `user`, `role`, and `isAuthenticated`.
2. **`ThemeContext`**: Controls the color scheme (light mode defaults with system preferences).
3. **`SocketContext`**: Initiates Socket.io links and exports hook events for notifications.
4. **`NotificationContext`**: Handles custom toast notifications. Exports clean push methods like `showToast("Welcome!", "success")`.

### Custom Hooks
- **`useAuth()`**: Accesses `AuthContext` attributes.
- **`useSocket()`**: Subscribes components to real-time events.
- **`useQuery` / `useMutation`**: TanStack Query wrappers for API integrations.
- **`useClickOutside(ref, callback)`**: Closes drop-downs and menus on clicking outside the target element.
- **`useMediaQuery(query)`**: Responsive window hooks to adjust layouts for mobile vs desktop views.

---

## 6. Services & Utilities

### Network Services (`services/api.js`)
- Configured using **Axios instances** pointing to `/api/v1`.
- Intercepts requests to automatically attach credentials (`withCredentials: true` to handle cookies).
- Intercepts responses to catch `401 Unauthorized` codes and clear client sessions.

### Upload Helper (`services/cloudinary.js`)
- Encapsulates direct uploads to Cloudinary using secure signed URLs from the Express server.

### Utilities (`utils/`)
- `cn(...inputs)`: Combines Tailwind classes conditionally using `clsx` and `tailwind-merge`.
- `formatDate(date)`: Localizes ISO timestamps (e.g. to IST: `3rd July, 2026`).
- `currencyFormat(amount)`: Formats currency inputs into Indian Rupees (`₹`).

---

## 7. Middleware & Validation Strategy

### Express Middleware Layer
- **`authMiddleware`**: Verifies JWT authorization cookies. Decodes the user payload and attaches it to `req.user`.
- **`roleGuard(allowedRoles)`**: Compares `req.user.role` against a whitelist. If unmatched, returns a `403 Forbidden` response.
- **`validateBody(zodSchema)`**: Validates request inputs before hitting controllers.
- **`errorHandler`**: Catches system errors, logs traces, and returns clean responses:
  ```json
  { "success": false, "error": { "message": "Reason..." } }
  ```

### Validation Strategy (Zod Integration)
- **Shared Schemas**: Validation rules (e.g., student inputs, payment actions) are defined in Zod schemas. These are imported on the frontend for client-side form validation and mirrored on the backend to validate incoming APIs.

---

## 8. Environment Variables

### Frontend Variables (`client/.env`)
```bash
VITE_API_URL=http://localhost:5000/api/v1
VITE_SOCKET_URL=http://localhost:5000
```

### Backend Variables (`server/.env`)
```bash
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/ck_classes
JWT_SECRET=your_jwt_secret_must_be_very_strong_minimum_32_characters
JWT_COOKIE_NAME=ck_session_token
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_coaching_smtp_email@gmail.com
SMTP_PASS=your_smtp_app_password
NODE_ENV=development
```

---

## 9. Core System Flows

### Authentication Flow

```mermaid
sequenceDiagram
    participant User as Client Browser
    participant API as Express Router
    participant DB as MongoDB
    
    User->>API: POST /api/v1/auth/login {email, password}
    API->>DB: Fetch User by Email
    DB-->>API: User Record + Hash
    API->>API: Verify Password via bcrypt.compare()
    API->>API: Generate signed JWT (Claims: id, role)
    API->>User: HTTP 200 OK + Set-Cookie (httpOnly, Secure, SameSite)
```

### Protected Route Flow

```mermaid
sequenceDiagram
    participant Route as Route Guard Component
    participant Auth as AuthContext
    participant Browser as Browser Storage
    
    Route->>Auth: Request verification status
    alt Is Logged In
        Auth-->>Route: User Object & Role
        Route->>Route: Render Layout & Page Children
    else Credentials Missing
        Auth-->>Route: null
        Route->>Browser: Redirect to /login
    end
```

### File Upload Flow

```mermaid
sequenceDiagram
    participant Client as React Client
    participant API as Express Server
    participant Cloud as Cloudinary CDN
    
    Client->>API: GET /api/v1/cloudinary/sign
    API-->>Client: Secure Signed Upload Parameters
    Client->>Cloud: POST file + Signature
    Cloud-->>Client: Image/PDF asset URL
    Client->>API: POST /api/v1/homework/submit {fileUrl}
    API-->>Client: HTTP 201 Created
```
