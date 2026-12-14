import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/common/ProtectedRoute';
import { useAuth } from './hooks/useAuth';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminLeaveCalendar from './pages/admin/AdminLeaveCalendar';
import EmployeeManagement from './pages/admin/EmployeeManagement';
import ManageLeaveRequests from './pages/admin/ManageLeaveRequests';
import LoginPage from './pages/auth/LoginPage';
import NotFoundPage from './pages/common/NotFoundPage';
import ApplyLeave from './pages/employee/ApplyLeave';
import EmployeeDashboard from './pages/employee/EmployeeDashboard';
import EmployeeLeaveCalendar from './pages/employee/EmployeeLeaveCalendar';
import EmployeeProfile from './pages/employee/EmployeeProfile';
import LeaveHistory from './pages/employee/LeaveHistory';
import { ROLES } from './utils/formatters';

function RootRedirect() {
  const { isAuthenticated, user, initializing } = useAuth();
  if (initializing) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return (
    <Navigate
      to={user?.role === ROLES.ADMIN ? '/admin/dashboard' : '/employee/dashboard'}
      replace
    />
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<LoginPage />} />

      {/* Employee Routes */}
      <Route element={<ProtectedRoute allowedRoles={[ROLES.EMPLOYEE]} />}>
        <Route path="/employee/dashboard" element={<EmployeeDashboard />} />
        <Route path="/employee/profile" element={<EmployeeProfile />} />
        <Route path="/employee/apply-leave" element={<ApplyLeave />} />
        <Route path="/employee/leave-history" element={<LeaveHistory />} />
        <Route
          path="/employee/leave-calendar"
          element={<EmployeeLeaveCalendar />}
        />
      </Route>

      {/* Admin Routes */}
      <Route element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]} />}>
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route
          path="/admin/leave-requests"
          element={<ManageLeaveRequests />}
        />
        <Route path="/admin/employees" element={<EmployeeManagement />} />
        <Route path="/admin/leave-calendar" element={<AdminLeaveCalendar />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
