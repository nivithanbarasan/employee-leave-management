# LeaveFlow — Employee Leave Management System (Frontend)

A responsive, role-based corporate **Employee Leave Management System** built with **React.js**, **Bootstrap 5**, **React Router DOM**, and **Axios**, designed to integrate with a **Spring Boot + MySQL** REST backend.

## Features

### Authentication & Role Routing
- Email and password login with client-side validation and backend error handling.
- Automatic role-based routing (`EMPLOYEE` → `/employee/dashboard`, `ADMIN` → `/admin/dashboard`).
- In-memory token & session handling (no `localStorage` or hardcoded fallback data).
- Graceful error alerts with retry controls when the Spring Boot backend is unreachable.

### Employee Portal
- **Dashboard**: Employee summary, Total Leave Balance, Available Casual Leave, Available Sick Leave, Pending / Approved / Rejected request counts, and recent requests.
- **Profile**: Employee ID, Name, Email, Department, Designation, and leave balance breakdown.
- **Apply Leave**: Validated form supporting Casual, Sick, and Earned Leave, date range duration preview, and reason validation.
- **Leave History**: Searchable and filterable table showing leave type, dates, days, reason, status, and admin rejection remarks.
- **Leave Calendar**: Interactive monthly calendar highlighting all employee leave requests with click-to-inspect details.

### Admin Portal
- **Admin Dashboard**: Organization KPIs for Total Employees, Total Leave Requests, Pending, Approved, and Rejected requests.
- **Manage Leave Requests**: Search/filter by employee, status, leave type, and department; inspect employee profile details; approve or reject requests with mandatory rejection remarks.
- **Employee Management**: Searchable employee directory, profile viewer, and leave balance editor (Casual, Sick, Earned).
- **Admin Leave Calendar**: Organization-wide monthly leave calendar filterable by employee, department, and status.

## Tech Stack
- React 19 + Vite
- React Router DOM
- Axios
- Bootstrap 5 + Bootstrap Icons

## Configuration

Update `.env` (see `.env.example`) to point to your Spring Boot REST API:

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

## Scripts

```bash
npm install
npm run dev
npm run lint
npm run build
```

## Spring Boot Backend API Documentation

All required backend REST endpoints, request payloads, and JSON response schemas are documented in [`API_DOCUMENTATION.md`](./API_DOCUMENTATION.md).
