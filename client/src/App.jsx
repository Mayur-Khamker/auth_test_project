import { Navigate, Route, Routes } from "react-router-dom";

import Alert from "./components/Alert";
import PageLoader from "./components/PageLoader";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";
import useAuth from "./hooks/useAuth";
import DashboardLayout from "./layout/DashboardLayout";
import Activity from "./pages/Activity";
import AdminDashboard from "./pages/AdminDashboard";
import Calendar from "./pages/Calendar";
import Dashboard from "./pages/Dashboard";
import Expenses from "./pages/Expenses";
import Goals from "./pages/Goals";
import Habits from "./pages/Habits";
import Login from "./pages/Login";
import Notes from "./pages/Notes";
import Profile from "./pages/Profile";
import Register from "./pages/Register";
import Security from "./pages/Security";
import Settings from "./pages/Settings";
import TaskBoard from "./pages/TaskBoard";
import Tasks from "./pages/Tasks";

function App() {
  const { dismissNotice, isAuthenticated, isBootstrapping, notice } = useAuth();

  if (isBootstrapping) {
    return <PageLoader message="Restoring your session..." />;
  }

  return (
    <div className="app-shell">
      {notice ? (
        <div className="global-notice">
          <Alert
            message={notice.message}
            onClose={dismissNotice}
            title={notice.type === "success" ? "Success" : "Notice"}
            variant={notice.type}
          />
        </div>
      ) : null}

      <Routes>
        <Route
          path="/"
          element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />}
        />
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/task-board" element={<TaskBoard />} />
            <Route path="/notes" element={<Notes />} />
            <Route path="/expenses" element={<Expenses />} />
            <Route path="/habits" element={<Habits />} />
            <Route path="/goals" element={<Goals />} />
            <Route path="/calendar" element={<Calendar />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/activity" element={<Activity />} />
            <Route path="/security" element={<Security />} />
            <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
              <Route path="/admin" element={<AdminDashboard />} />
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;
