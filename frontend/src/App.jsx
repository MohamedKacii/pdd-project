import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/Layout';
import StudentLayout from './components/StudentLayout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import BusesPage from './pages/BusesPage';
import DriversPage from './pages/DriversPage';
import RoutesPage from './pages/RoutesPage';
import StopsPage from './pages/StopsPage';
import SchedulesPage from './pages/SchedulesPage';
import TripsPage from './pages/TripsPage';
import IncidentsPage from './pages/IncidentsPage';
import UsersPage from './pages/UsersPage';
import SubscriptionsPage from './pages/SubscriptionsPage';
import AssignmentsPage from './pages/AssignmentsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import NotificationsPage from './pages/NotificationsPage';
import SettingsPage from './pages/SettingsPage';
// Student pages
import StudentDashboardPage from './pages/student/StudentDashboardPage';
import StudentBookingPage from './pages/student/StudentBookingPage';
import StudentTicketsPage from './pages/student/StudentTicketsPage';
import StudentRoutesPage from './pages/student/StudentRoutesPage';
import StudentHistoryPage from './pages/student/StudentHistoryPage';
import StudentIncidentsPage from './pages/student/StudentIncidentsPage';
import StudentNotificationsPage from './pages/student/StudentNotificationsPage';
import StudentProfilePage from './pages/student/StudentProfilePage';

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div className="loading-screen"><div className="loading-spinner" /></div>;
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen"><div className="loading-spinner" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'ADMIN') return <Navigate to="/student" replace />;
  return children;
}

function StudentRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen"><div className="loading-spinner" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'ADMIN') return <Navigate to="/" replace />;
  return children;
}

function AppRoutes() {
  const { isAuthenticated, user, loading } = useAuth();
  if (loading) return <div className="loading-screen"><div className="loading-spinner" /></div>;

  // Determine where to redirect after login based on role
  const homeRedirect = user?.role === 'ADMIN' ? '/' : '/student';

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to={homeRedirect} replace /> : <LoginPage />} />

      {/* Admin routes */}
      <Route element={<AdminRoute><Layout /></AdminRoute>}>
        <Route index element={<DashboardPage />} />
        <Route path="buses" element={<BusesPage />} />
        <Route path="drivers" element={<DriversPage />} />
        <Route path="routes" element={<RoutesPage />} />
        <Route path="stops" element={<StopsPage />} />
        <Route path="schedules" element={<SchedulesPage />} />
        <Route path="trips" element={<TripsPage />} />
        <Route path="incidents" element={<IncidentsPage />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="subscriptions" element={<SubscriptionsPage />} />
        <Route path="assignments" element={<AssignmentsPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* Student routes */}
      <Route path="student" element={<StudentRoute><StudentLayout /></StudentRoute>}>
        <Route index element={<StudentDashboardPage />} />
        <Route path="booking" element={<StudentBookingPage />} />
        <Route path="tickets" element={<StudentTicketsPage />} />
        <Route path="routes" element={<StudentRoutesPage />} />
        <Route path="history" element={<StudentHistoryPage />} />
        <Route path="incidents" element={<StudentIncidentsPage />} />
        <Route path="notifications" element={<StudentNotificationsPage />} />
        <Route path="profile" element={<StudentProfilePage />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
