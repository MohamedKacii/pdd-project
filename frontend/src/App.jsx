import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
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

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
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
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
