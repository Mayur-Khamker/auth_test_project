import NotificationBell from "../components/NotificationBell";
import ProfileAvatar from "../components/ProfileAvatar";
import ThemeToggle from "../components/ThemeToggle";
import useAuth from "../hooks/useAuth";

function DashboardTopbar({ onMenuToggle, title }) {
  const { logout, user } = useAuth();

  return (
    <header className="dashboard-topbar">
      <div className="topbar-title">
        <button
          aria-label="Toggle dashboard navigation"
          className="icon-button topbar-menu"
          type="button"
          onClick={onMenuToggle}
        >
          =
        </button>
        <div>
          <span className="eyebrow">Authenticated App</span>
          <h1>{title}</h1>
        </div>
      </div>

      <div className="topbar-profile">
        <div className="topbar-user-copy">
          <strong>{user?.name}</strong>
          <span>{user?.role}</span>
        </div>
        <ProfileAvatar name={user?.name} />
        <div className="topbar-action-row">
          <ThemeToggle />
          <NotificationBell />
          <button className="button ghost" type="button" onClick={() => logout()}>
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}

export default DashboardTopbar;
