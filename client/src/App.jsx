import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import RequireModule from './components/RequireModule.jsx';
import AppShell from './components/layout/AppShell.jsx';
import { useAuth } from './context/AuthContext.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Inbox from './pages/Inbox.jsx';
import Team from './pages/Team.jsx';
import People from './pages/People.jsx';
import EmployeeDetail from './pages/EmployeeDetail.jsx';
import OrgChart from './pages/OrgChart.jsx';
import Onboarding from './pages/Onboarding.jsx';
import Documents from './pages/Documents.jsx';
import Attendance from './pages/Attendance.jsx';
import Leave from './pages/Leave.jsx';
import Timesheets from './pages/Timesheets.jsx';
import Projects from './pages/Projects.jsx';
import Payroll from './pages/Payroll.jsx';
import Expenses from './pages/Expenses.jsx';
import Hiring from './pages/Hiring.jsx';
import Performance from './pages/Performance.jsx';
import Learning from './pages/Learning.jsx';
import Engagement from './pages/Engagement.jsx';
import Helpdesk from './pages/Helpdesk.jsx';
import Assets from './pages/Assets.jsx';
import Reports from './pages/Reports.jsx';
import Settings from './pages/Settings.jsx';
import Profile from './pages/Profile.jsx';
import Appearance from './pages/Appearance.jsx';
import NotFound from './pages/NotFound.jsx';

function LoginRoute() {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return <Navigate to="/" replace />;
  return <Login />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginRoute />} />

      <Route
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="inbox" element={<Inbox />} />
        <Route path="team" element={<Team />} />

        <Route path="people" element={<RequireModule module="People"><People /></RequireModule>} />
        <Route path="people/:id" element={<RequireModule module="People"><EmployeeDetail /></RequireModule>} />
        <Route path="org" element={<RequireModule module="People"><OrgChart /></RequireModule>} />
        <Route path="onboarding" element={<RequireModule module="Onboarding"><Onboarding /></RequireModule>} />
        <Route path="documents" element={<RequireModule module="Documents"><Documents /></RequireModule>} />

        <Route path="attendance" element={<RequireModule module="Attendance"><Attendance /></RequireModule>} />
        <Route path="leave" element={<RequireModule module="Leave"><Leave /></RequireModule>} />
        <Route path="timesheets" element={<RequireModule module="Timesheets"><Timesheets /></RequireModule>} />
        <Route path="projects" element={<RequireModule module="Timesheets"><Projects /></RequireModule>} />

        <Route path="payroll" element={<RequireModule module="Payroll"><Payroll /></RequireModule>} />
        <Route path="expenses" element={<RequireModule module="Expenses"><Expenses /></RequireModule>} />

        <Route path="hiring" element={<RequireModule module="Hiring"><Hiring /></RequireModule>} />
        <Route path="performance" element={<RequireModule module="Performance"><Performance /></RequireModule>} />
        <Route path="learning" element={<RequireModule module="Learning"><Learning /></RequireModule>} />
        <Route path="engagement" element={<RequireModule module="Engagement"><Engagement /></RequireModule>} />

        <Route path="helpdesk" element={<RequireModule module="Helpdesk"><Helpdesk /></RequireModule>} />
        <Route path="assets" element={<RequireModule module="Assets"><Assets /></RequireModule>} />
        <Route path="reports" element={<RequireModule module="Reports"><Reports /></RequireModule>} />
        <Route path="settings" element={<RequireModule module="Settings"><Settings /></RequireModule>} />

        <Route path="profile" element={<Profile />} />
        <Route path="appearance" element={<Appearance />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}