import { Outlet, useLocation } from "react-router-dom";
import { useMemo, useState } from "react";

import DashboardSidebar from "./DashboardSidebar";
import DashboardTopbar from "./DashboardTopbar";

const pageTitles = {
  "/activity": "My Activity",
  "/admin": "Admin Panel",
  "/calendar": "Calendar Planner",
  "/dashboard": "Dashboard",
  "/expenses": "Expense Tracker",
  "/goals": "Goal Tracker",
  "/habits": "Habit Tracker",
  "/notes": "Notes Manager",
  "/profile": "Profile",
  "/security": "Security",
  "/settings": "Settings",
  "/task-board": "Task Board",
  "/tasks": "Tasks",
};

function DashboardLayout() {
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const title = useMemo(
    () => pageTitles[location.pathname] || "Dashboard",
    [location.pathname],
  );

  return (
    <div className={`workspace-shell ${isSidebarOpen ? "sidebar-open" : ""}`}>
      <div
        className="workspace-overlay"
        onClick={() => setIsSidebarOpen(false)}
        onKeyDown={() => setIsSidebarOpen(false)}
        role="presentation"
      />
      <DashboardSidebar onNavigate={() => setIsSidebarOpen(false)} />
      <div className="workspace-main">
        <DashboardTopbar
          onMenuToggle={() => setIsSidebarOpen((current) => !current)}
          title={title}
        />
        <main className="workspace-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
