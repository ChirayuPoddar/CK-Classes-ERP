# Tasks — C.K. Classes ERP Setup

## Development Operations
- [x] Create git monorepo `.gitignore` and initialize project git
- [x] Scaffold Vite + React application in `client/`
- [x] Configure Tailwind CSS and PostCSS (v4 compatible)
- [x] Set up path resolution aliases using `@/` in `vite.config.js` and `jsconfig.json`
- [x] Declare environment configuration templates (`.env` and `.env.example`)
- [x] Modify `Student.js` model to remove deleted fields
- [x] Modify `studentValidator.js` to clean validators and add Class dropdown values constraints
- [x] Set up Prettier format rules
- [x] Refine `Students.jsx` modal and actions:
  - [x] Save Button Loading (disable buttons, prevent closing, show "Saving..." or "Creating...")
  - [x] Profile Photo Delete (integrate delete photo call and render trash button)
  - [x] Printable A4 Profile (jsPDF profile compiler, add print profile icon button)
  - [x] Standardize actions list columns (View, Edit, Download ID Card, Print Profile, Delete)
- [x] Refine `Teachers.jsx` modal and actions:
  - [x] Redesign Teacher View details modal to match student layout
  - [x] Save Button Loading (disable inputs and buttons, show spinner, update label text)
  - [x] Profile Photo Delete (integrate delete photo call and uploader button)
  - [x] Implement Teacher ID Card PVC downloader
  - [x] Implement Printable A4 Profile compiler
  - [x] Standardize actions list columns (View, Edit, Download ID Card, Print Profile, Delete)

## Phase 3.1 Refinements
- [x] Backend Refinement:
  - [x] Update Mongoose enum validation in `server/src/models/Timetable.js` to allow `'Sunday'`
  - [x] Modify `bulkReplacePeriods` in `PeriodService.js` to preserve existing period IDs and delete only removed items
- [x] Frontend Dynamic Settings & Sunday Grid:
  - [x] Extend `daysOfWeek` to include `Sunday` in the main grid, printing layouts, and filter lists in `Timetable.jsx`
  - [x] Reformat `TimetableCell` lecture card layout (Subject on top, Teacher bottom-left, Room bottom-right)
  - [x] Remove the Period Settings modal and replace with direct Add Period button above the grid
  - [x] Add inline delete period row actions in the main grid with active schedule warning prompt
- [x] Teacher Timetable Refinement:
  - [x] Add summary header in Teacher Timetable showing teacher's name, assigned subjects, and weekly lecture count
  - [x] Simplify Teacher Timetable cards to show ONLY Class and Room info (removed Subject and Teacher)
- [x] Bug Fixes & Grid Alignment:
  - [x] Safely extract and assign slot IDs during cell clicks to prevent unschedule slot lookup bugs
  - [x] Set uniform fixed column widths (12%) and card/empty cell heights (64px) to form a perfectly aligned grid
  - [x] Run `npm run build` in `client` to verify compilation

## Phase 4.3 Attendance Override & History
- [x] Backend Models:
  - [x] Create `AttendanceOverrideHistory` model
  - [x] Modify `AttendanceSession` model status enums (Completed, Locked, Overridden, Pending)
- [x] Backend Service updates:
  - [x] Add paginated sessions filtering & search in `AttendanceService`
  - [x] Implement override tracking comparing record statuses on update
  - [x] Add override history fetcher method
- [x] Backend Router & Controller updates:
  - [x] Map paginated query and override history endpoints in route files
- [x] Client Layout & Routing:
  - [x] Add `/admin/attendance/history` page route in `AppRoutes.jsx`
  - [x] Add route to `isNoNavbarPage` check in `DashboardLayout.jsx`
  - [x] Update main `Attendance.jsx` layout button to redirect to history page
- [x] Client Attendance History Page:
  - [x] Build `AttendanceHistory.jsx` containing filters, paginated table, details drawers, override tabs, and custom confirm modals
- [x] Verification:
  - [x] Run `npm run build` in `client` to verify compilation

## Phase 4.4 Attendance Analytics & Student Profile
- [x] Backend Analytics APIs:
  - [x] Implement aggregated stats & breakdowns in `getAttendanceAnalytics` service method
  - [x] Implement `getStudentAttendanceProfile` querying subject-wise tables & calendar logs
- [x] Client Layout & Routing:
  - [x] Register `/admin/attendance/analytics` page route in `AppRoutes.jsx`
  - [x] Add routes to `isNoNavbarPage` check in `DashboardLayout.jsx`
  - [x] Replace Export Excel button on main layout to redirect to analytics page
- [x] Client Attendance Analytics & Profile Drawer:
  - [x] Build `AttendanceAnalytics.jsx` page view containing cards, Recharts plots, student roster lists, profile drawer with monthly hover calendars, and Excel downloads
- [x] Verification:
  - [x] Run `npm run build` in `client` to verify compilation

## Core Framework
- [x] Configure Axios API adapter client with response cookie interceptors
- [x] Instantiate TanStack Query client wrapper inside React root context
- [x] Declare Authentication Context provider (`AuthContext`)
- [x] Declare Protected Route and Role-Based Guard components
- [x] Map initial route tree in React Router `AppRoutes`
- [x] Implement Backend bulk delete routes:
  - [x] Add `DELETE /api/v1/students/bulk` route and `StudentController.bulkDeleteStudents`
  - [x] Add `DELETE /api/v1/teachers/bulk` route and `TeacherController.bulkDeleteTeachers`

## Layouts & Structure
- [x] Create `PublicLayout` containing header/footer frame templates
- [x] Create `AuthLayout` containing radial gradient background frames
- [x] Create `DashboardLayout` wrapping core application interfaces
- [x] Create `Sidebar` displaying role-based navigators
- [x] Create `Navbar` containing context breadcrumbs and notifications trigger

## Reusable Components
- [x] Create multi-variant `Button` primitive
- [x] Create Hook-Form compatible `Input` primitive
- [x] Create compound `Card` layouts container
- [x] Create high-performance Framer-Motion `Modal` portal
- [x] Create custom loading screen placeholder `Loading`
- [x] Create retry-capable error screen `Error`

## Authentication Module
- [x] Design User Schema with password recovery & multi-session refresh capabilities
- [x] Seed default admin account (`admin@ckclasses.com`)
- [x] Implement backend endpoints: Login, Logout, Session validation (Me)
- [x] Implement token rotation refresh endpoint (`POST /auth/refresh`)
- [x] Implement secure forgot & reset password API logic
- [x] Add auto-refresh interceptors & queueing to Axios client
- [x] Create fully interactive Login View with password toggle and session status checks
- [x] Create Forgot Password View with SMS/OTP UI mockup block
- [x] Create Reset Password View with input validation (Zod)
- [x] Create Unauthorized & Forbidden landing pages
- [x] Verify API responses and test end-to-end user login/retrievals via HTTP requests

## Public Landing Page
- [x] Design sticky transparent header transitioning on scroll in `PublicLayout`
- [x] Build animated Hero Section in `Home.jsx`
- [x] Implement smooth headline reveal animations using Framer Motion
- [x] Create floating metrics cards with dynamic numbers counter components
