import { useEffect, useState } from "react";

import Alert from "../components/Alert";
import ConfirmDialog from "../components/ConfirmDialog";
import DashboardCard from "../components/DashboardCard";
import EmptyState from "../components/EmptyState";
import useAuth from "../hooks/useAuth";
import {
  deleteAdminUser,
  getAdminDashboardSummary,
  getAdminUsers,
  updateAdminUserRole,
} from "../services/adminService";
import { formatDate, formatDateTime } from "../utils/formatters";

function AdminDashboard() {
  const { setNotice, user } = useAuth();
  const [adminData, setAdminData] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [pendingAction, setPendingAction] = useState(null);
  const [isMutating, setIsMutating] = useState(false);

  const updateMetrics = (updater) => {
    setAdminData((current) => {
      if (!current?.data?.metrics) {
        return current;
      }

      return {
        ...current,
        data: {
          ...current.data,
          metrics: updater(current.data.metrics),
        },
      };
    });
  };

  const isRecentUser = (createdAt) =>
    new Date(createdAt).getTime() >= Date.now() - 7 * 24 * 60 * 60 * 1000;

  useEffect(() => {
    let isMounted = true;

    const loadAdminData = async () => {
      try {
        const [summaryResponse, usersResponse] = await Promise.all([
          getAdminDashboardSummary(),
          getAdminUsers(),
        ]);

        if (!isMounted) {
          return;
        }

        setAdminData(summaryResponse);
        setAllUsers(usersResponse.data.users);
      } catch (apiError) {
        if (!isMounted) {
          return;
        }

        setError(apiError.message);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadAdminData();

    return () => {
      isMounted = false;
    };
  }, [setNotice]);

  const openDeleteDialog = (managedUser) => {
    setPendingAction({
      description: `Delete ${managedUser.name}'s account permanently? This action cannot be undone.`,
      onConfirm: async () => {
        const response = await deleteAdminUser(managedUser.id);
        setAllUsers((current) => current.filter((entry) => entry.id !== managedUser.id));
        updateMetrics((currentMetrics) => ({
          ...currentMetrics,
          recentUsers: isRecentUser(managedUser.createdAt)
            ? Math.max(0, currentMetrics.recentUsers - 1)
            : currentMetrics.recentUsers,
          totalAdmins:
            managedUser.role === "admin"
              ? Math.max(0, currentMetrics.totalAdmins - 1)
              : currentMetrics.totalAdmins,
          totalUsers: Math.max(0, currentMetrics.totalUsers - 1),
        }));
        return response;
      },
      title: "Delete user",
      variant: "danger",
    });
  };

  const openRoleDialog = (managedUser, nextRole) => {
    setPendingAction({
      description: `Change ${managedUser.name}'s role to ${nextRole}?`,
      onConfirm: async () => {
        const response = await updateAdminUserRole({
          role: nextRole,
          userId: managedUser.id,
        });

        setAllUsers((current) =>
          current.map((entry) =>
            entry.id === managedUser.id ? { ...entry, role: response.data.user.role } : entry,
          ),
        );

        if (managedUser.role !== response.data.user.role) {
          updateMetrics((currentMetrics) => ({
            ...currentMetrics,
            totalAdmins:
              response.data.user.role === "admin"
                ? currentMetrics.totalAdmins + 1
                : Math.max(0, currentMetrics.totalAdmins - 1),
          }));
        }

        return response;
      },
      title: "Update role",
      variant: "default",
    });
  };

  const handleConfirmAction = async () => {
    if (!pendingAction) {
      return;
    }

    setIsMutating(true);
    setError("");

    try {
      const response = await pendingAction.onConfirm();
      setNotice({
        type: "success",
        message: response?.message || "Admin action completed successfully.",
      });
      setPendingAction(null);
    } catch (apiError) {
      setError(apiError.message);
    } finally {
      setIsMutating(false);
    }
  };

  return (
    <div className="dashboard-page">
      <section className="dashboard-stats">
        <DashboardCard eyebrow="Admin" title="Workspace overview">
          {isLoading ? <p className="message info">Loading admin summary...</p> : null}
          {error ? <Alert message={error} title="Admin request failed" variant="error" /> : null}
          {adminData?.data?.metrics ? (
            <div className="stat-grid">
              <div className="stat-item">
                <strong>Total users</strong>
                <span>{adminData.data.metrics.totalUsers}</span>
              </div>
              <div className="stat-item">
                <strong>Admins</strong>
                <span>{adminData.data.metrics.totalAdmins}</span>
              </div>
              <div className="stat-item">
                <strong>Joined this week</strong>
                <span>{adminData.data.metrics.recentUsers}</span>
              </div>
            </div>
          ) : null}
        </DashboardCard>

        <DashboardCard eyebrow="Session" title="Signed in as">
          <div className="details-grid">
            <div>
              <dt>Name</dt>
              <dd>{user?.name}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{user?.email}</dd>
            </div>
            <div>
              <dt>Role</dt>
              <dd>{user?.role}</dd>
            </div>
            <div>
              <dt>Last login</dt>
              <dd>{formatDateTime(user?.lastLoginAt)}</dd>
            </div>
          </div>
        </DashboardCard>
      </section>

      <DashboardCard eyebrow="Users" title="Manage user access">
        {allUsers.length ? (
          <div className="user-table">
            <div className="user-table-head">
              <span>User</span>
              <span>Role</span>
              <span>Joined</span>
              <span>Actions</span>
            </div>
            {allUsers.map((managedUser) => (
              <div className="user-table-row" key={managedUser.id}>
                <div>
                  <strong>{managedUser.name}</strong>
                  <span>{managedUser.email}</span>
                </div>
                <span className="role-pill">{managedUser.role}</span>
                <span>{formatDate(managedUser.createdAt)}</span>
                <div className="inline-actions">
                  <button
                    className="button ghost"
                    type="button"
                    onClick={() =>
                      openRoleDialog(
                        managedUser,
                        managedUser.role === "admin" ? "user" : "admin",
                      )
                    }
                    disabled={managedUser.id === user?.id || isMutating}
                  >
                    {managedUser.role === "admin" ? "Make user" : "Make admin"}
                  </button>
                  <button
                    className="button ghost danger-outline"
                    type="button"
                    onClick={() => openDeleteDialog(managedUser)}
                    disabled={managedUser.id === user?.id || isMutating}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            description="No users are available to manage yet."
            title="No users found"
          />
        )}
      </DashboardCard>

      {pendingAction ? (
        <ConfirmDialog
          confirmLabel={pendingAction.variant === "danger" ? "Delete user" : "Save change"}
          description={pendingAction.description}
          isLoading={isMutating}
          onCancel={() => setPendingAction(null)}
          onConfirm={handleConfirmAction}
          title={pendingAction.title}
          variant={pendingAction.variant}
        />
      ) : null}
    </div>
  );
}

export default AdminDashboard;
