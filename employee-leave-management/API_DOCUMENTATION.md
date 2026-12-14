# Spring Boot REST API Contract — Employee Leave Management System

The React frontend communicates exclusively with the Spring Boot backend via Axios using the configurable base URL:

```text
VITE_API_BASE_URL=http://localhost:8080/api
```

> **Authentication & CORS Notes**
> - Enable CORS on Spring Boot for the frontend origin (e.g. `http://localhost:5173`) with `allowCredentials = true` and `Authorization`, `Content-Type` headers allowed.
> - The Axios client supports **JWT Bearer tokens** (stored in memory only, never `localStorage`) and/or **HttpOnly cookie sessions** (`withCredentials: true`).
> - Role values supported by the frontend: `EMPLOYEE`, `ADMIN` (also accepts `ROLE_EMPLOYEE` / `ROLE_ADMIN`).

---

## 1. Authentication Endpoints

### `POST /api/auth/login`
Authenticates an Employee or Admin using email and password.

**Request Body:**
```json
{
  "email": "jane.doe@company.com",
  "password": "secretPassword"
}
```

**Response (`200 OK`):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 12,
    "employeeId": "EMP-1012",
    "name": "Jane Doe",
    "email": "jane.doe@company.com",
    "role": "EMPLOYEE",
    "department": "Engineering",
    "designation": "Software Engineer"
  }
}
```

**Error (`401 Unauthorized`):**
```json
{
  "message": "Invalid email or password."
}
```

### `GET /api/auth/me`
Returns the currently authenticated user (used to restore cookie-based sessions on page reload).

**Response (`200 OK`):**
```json
{
  "id": 12,
  "employeeId": "EMP-1012",
  "name": "Jane Doe",
  "email": "jane.doe@company.com",
  "role": "EMPLOYEE",
  "department": "Engineering",
  "designation": "Software Engineer"
}
```

### `POST /api/auth/logout`
Invalidates the active server session (if stateful) or returns `200 OK`.

---

## 2. Employee Endpoints (`ROLE_EMPLOYEE`)

### `GET /api/employee/dashboard`
Returns the employee's profile summary, leave balances, leave request counts, and recent leave requests.

**Response (`200 OK`):**
```json
{
  "profile": {
    "id": 12,
    "employeeId": "EMP-1012",
    "name": "Jane Doe",
    "email": "jane.doe@company.com",
    "department": "Engineering",
    "designation": "Software Engineer",
    "role": "EMPLOYEE",
    "casualLeaveBalance": 8,
    "sickLeaveBalance": 6,
    "earnedLeaveBalance": 12,
    "totalLeaveBalance": 26
  },
  "totalLeaveBalance": 26,
  "availableCasualLeave": 8,
  "availableSickLeave": 6,
  "availableEarnedLeave": 12,
  "pendingRequests": 1,
  "approvedRequests": 3,
  "rejectedRequests": 0,
  "recentRequests": [
    {
      "id": 105,
      "leaveType": "CASUAL",
      "startDate": "2026-12-18",
      "endDate": "2026-12-19",
      "numberOfDays": 2,
      "reason": "Family event",
      "status": "PENDING",
      "rejectionRemarks": ""
    }
  ]
}
```

### `GET /api/employee/profile`
Returns the authenticated employee's full profile and leave balances.

**Response (`200 OK`):**
```json
{
  "id": 12,
  "employeeId": "EMP-1012",
  "name": "Jane Doe",
  "email": "jane.doe@company.com",
  "department": "Engineering",
  "designation": "Software Engineer",
  "role": "EMPLOYEE",
  "casualLeaveBalance": 8,
  "sickLeaveBalance": 6,
  "earnedLeaveBalance": 12,
  "totalLeaveBalance": 26
}
```

### `POST /api/employee/leaves`
Submits a new leave request.

**Request Body:**
```json
{
  "leaveType": "CASUAL",
  "startDate": "2026-12-22",
  "endDate": "2026-12-24",
  "reason": "Year-end family travel"
}
```

> Allowed `leaveType` values: `CASUAL`, `SICK`, `EARNED`.

**Response (`201 Created` or `200 OK`):**
```json
{
  "id": 108,
  "leaveType": "CASUAL",
  "startDate": "2026-12-22",
  "endDate": "2026-12-24",
  "numberOfDays": 3,
  "reason": "Year-end family travel",
  "status": "PENDING",
  "rejectionRemarks": ""
}
```

**Validation Error (`400 Bad Request`):**
```json
{
  "message": "Insufficient casual leave balance.",
  "fieldErrors": {
    "endDate": "Requested duration exceeds available casual leave."
  }
}
```

### `GET /api/employee/leaves`
Returns all leave requests submitted by the authenticated employee.

**Response (`200 OK`):**
```json
[
  {
    "id": 108,
    "leaveType": "CASUAL",
    "startDate": "2026-12-22",
    "endDate": "2026-12-24",
    "numberOfDays": 3,
    "reason": "Year-end family travel",
    "status": "PENDING",
    "rejectionRemarks": ""
  }
]
```

### `GET /api/employee/leaves/calendar`
Returns the authenticated employee's leave requests for rendering on the Leave Calendar.

**Response (`200 OK`):** Same array format as `GET /api/employee/leaves`.

---

## 3. Admin Endpoints (`ROLE_ADMIN`)

### `GET /api/admin/dashboard`
Returns organization-wide statistics and recent leave requests.

**Response (`200 OK`):**
```json
{
  "totalEmployees": 48,
  "totalLeaveRequests": 124,
  "pendingRequests": 9,
  "approvedRequests": 102,
  "rejectedRequests": 13,
  "recentRequests": [
    {
      "id": 108,
      "employeeDbId": 12,
      "employeeId": "EMP-1012",
      "employeeName": "Jane Doe",
      "employeeEmail": "jane.doe@company.com",
      "department": "Engineering",
      "designation": "Software Engineer",
      "leaveType": "CASUAL",
      "startDate": "2026-12-22",
      "endDate": "2026-12-24",
      "numberOfDays": 3,
      "reason": "Year-end family travel",
      "status": "PENDING",
      "rejectionRemarks": ""
    }
  ]
}
```

### `GET /api/admin/leaves`
Returns all employee leave requests across the organization.

**Response (`200 OK`):** Array of leave request objects including employee metadata (`employeeDbId`, `employeeId`, `employeeName`, `employeeEmail`, `department`, `designation`).

### `PUT /api/admin/leaves/{leaveId}/approve`
Approves a pending leave request and deducts leave balance in MySQL.

**Response (`200 OK`):**
```json
{
  "id": 108,
  "status": "APPROVED",
  "rejectionRemarks": ""
}
```

### `PUT /api/admin/leaves/{leaveId}/reject`
Rejects a pending leave request with admin remarks.

**Request Body:**
```json
{
  "rejectionRemarks": "Critical release milestone scheduled during these dates."
}
```

**Response (`200 OK`):**
```json
{
  "id": 108,
  "status": "REJECTED",
  "rejectionRemarks": "Critical release milestone scheduled during these dates."
}
```

### `GET /api/admin/employees`
Returns all employees and their current leave balances.

**Response (`200 OK`):**
```json
[
  {
    "id": 12,
    "employeeId": "EMP-1012",
    "name": "Jane Doe",
    "email": "jane.doe@company.com",
    "department": "Engineering",
    "designation": "Software Engineer",
    "role": "EMPLOYEE",
    "casualLeaveBalance": 8,
    "sickLeaveBalance": 6,
    "earnedLeaveBalance": 12,
    "totalLeaveBalance": 26
  }
]
```

### `GET /api/admin/employees/{employeeId}`
Returns profile and leave balance details for a specific employee.

### `PUT /api/admin/employees/{employeeId}/leave-balance`
Updates an employee's leave balances.

**Request Body:**
```json
{
  "casualLeaveBalance": 10,
  "sickLeaveBalance": 8,
  "earnedLeaveBalance": 15
}
```

**Response (`200 OK`):** Updated employee profile object with recalculated `totalLeaveBalance`.

### `GET /api/admin/leaves/calendar`
Returns all employee leave requests and their statuses for the Admin Leave Calendar.
