import { NavLink } from "react-router-dom";

import ProfileAvatar from "../components/ProfileAvatar";
import useAuth from "../hooks/useAuth";

const baseItems = [
  { label: "Dashboard", to: "/dashboard" },
  { label: "Tasks", to: "/tasks" },
  { label: "Task Board", to: "/task-board" },
  { label: "Notes", to: "/notes" },
  { label: "Expenses", to: "/expenses" },
  { label: "Habits", to: "/habits" },
  { label: "Goals", to: "/goals" },
  { label: "Calendar", to: "/calendar" },
  { label: "Profile", to: "/profile" },
  { label: "Settings", to: "/settings" },
  { label: "My Activity", to: "/activity" },
  { label: "Security", to: "/security" },
];

function DashboardSidebar({ onNavigate }) {
  const { user } = useAuth();
  const navItems = user?.role === "admin" ? [...baseItems, { label: "Admin Panel", to: "/admin" }] : baseItems;

  return (
    <aside className="dashboard-sidebar">
      <div className="sidebar-brand">
        <span className="eyebrow">Workspace</span>
        <h2>Auth Console</h2>
      </div>

      <div className="sidebar-user">
        <ProfileAvatar name={user?.name} size="large" />
        <div>
          <strong>{user?.name}</strong>
          <span>{user?.email}</span>
        </div>
      </div>

      <nav className="sidebar-nav" aria-label="Dashboard navigation">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            className={({ isActive }) => `sidebar-link ${isActive ? "is-active" : ""}`}
            onClick={onNavigate}
            to={item.to}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export default DashboardSidebar;
