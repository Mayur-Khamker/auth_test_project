import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardCard from "../components/DashboardCard";
import EmptyState from "../components/EmptyState";
import ProfileAvatar from "../components/ProfileAvatar";
import useAuth from "../hooks/useAuth";
import { getTasks } from "../services/taskService";
import { formatDate, formatDateTime } from "../utils/formatters";
import useTasksWorkspace from "../hooks/useTasksWorkspace";
import { PieChart, Pie, Cell } from "recharts";
import TaskCard from "../components/TaskCard";
import { Tooltip } from "recharts";
import { Legend } from "recharts";
import { getExpenses } from "../services/expenseService";
import { getHabits } from "../services/habitService";

function Dashboard() {
  const { user } = useAuth();
  const { stats } = useTasksWorkspace();
  const [expenses, setExpenses] = useState([]);
  const [habits, setHabits] = useState([]);

  // this useEffect for Habit feching or Habit tracing
  useEffect(() => {
  const loadHabits = async () => {
    const response = await getHabits();
    setHabits(response.data.habits || []);
  };

  loadHabits();
}, []);

  // this useEffect for expence feching
  useEffect(() => {
  const loadExpenses = async () => {
    const response = await getExpenses();
    setExpenses(response.data.expenses || []);
  };
  loadExpenses();
  }, []);

  // thare is the taskChartData
  
  const taskChartData = [
  { name: "Completed", value: stats?.completedTasks || 0 },
  { name: "Pending", value: stats?.pendingTasks || 0 },
];

  // habit chart data
const habitChartData = habits.map((habit) => ({
  name: habit.habitName,
  value: habit.streak || 0,
}));

  // this is for expence chart data   
  const expenseChartData = Object.entries(
  expenses.reduce((acc, expense) => {
    const category = expense.category || "Other";
    const amount = expense.amount || 0;

    if (!acc[category]) {
      acc[category] = amount;
    } else {
      acc[category] += amount;
    }

    return acc;
  }, {})
    ).map(([category, total]) => ({
    name: category,
    value: total,
   }));

  const [taskOverview, setTaskOverview] = useState({
    stats: {
      completedTasks: 0,
      completionPercentage: 0,
      pendingTasks: 0,
      totalTasks: 0,
      upcomingTasks: 0,
    },
    tasks: [],
  });
  const [isLoadingTasks, setIsLoadingTasks] = useState(true);
  const quickLinks = [
    {
      description: "Capture new work, refine details, and manage status by workflow lane.",
      title: "Open tasks",
      to: "/tasks",
    },
    {
      description: "Drag tasks across a Kanban board and watch progress move in real time.",
      title: "Open task board",
      to: "/task-board",
    },
    {
      description: "Keep your ideas searchable with a dedicated personal notes space.",
      title: "Open notes",
      to: "/notes",
    },
    {
      description: "Track daily spending and review simple summaries by category and date.",
      title: "Review expenses",
      to: "/expenses",
    },
    {
      description: "Protect your streaks and keep recurring routines visible.",
      title: "Track habits",
      to: "/habits",
    },
    {
      description: "Monitor long-term progress and upcoming deadlines for major goals.",
      title: "Review goals",
      to: "/goals",
    },
    {
      description: "See tasks, habits, events, and goal deadlines together on one calendar.",
      title: "Open calendar",
      to: "/calendar",
    },
  ];

  useEffect(() => {
    let isMounted = true;

    const loadTaskOverview = async () => {
      try {
        const response = await getTasks({
          dueSoon: true,
          limit: 4,
          sortBy: "dueDate",
          sortOrder: "asc",
        });

        if (!isMounted) {
          return;
        }

        setTaskOverview({
          stats: response.data.stats,
          tasks: response.data.tasks,
        });
      } catch (_apiError) {
        if (isMounted) {
          setTaskOverview((current) => ({
            ...current,
            tasks: [],
          }));
        }
      } finally {
        if (isMounted) {
          setIsLoadingTasks(false);
        }
      }
    };

    loadTaskOverview();

    return () => {
      isMounted = false;
    };
  }, []);

return (
  <div className="dashboard-page">
    <section className="hero-banner">
      <div className="hero-banner-copy">
        <span className="eyebrow">Welcome back</span>
        <h2>{user?.name}</h2>
        <p>
          This is your personal productivity command center. Manage tasks, notes,
          expenses, habits, goals, and calendar plans from one authenticated workspace.
        </p>
      </div>
      <div className="hero-banner-user">
        <ProfileAvatar name={user?.name} size="large" />
        <div>
          <strong>{user?.email}</strong>
          <span>
            {user?.role === "admin"
              ? "Administrator access enabled"
              : "Standard member access"}
          </span>
        </div>
      </div>
    </section>

    <section className="dashboard-stats">
      <DashboardCard eyebrow="Account" title="Current status">
        <div className="stat-grid">
          <div className="stat-item">
            <strong>Role</strong>
            <span>{user?.role}</span>
          </div>
          <div className="stat-item">
            <strong>Joined</strong>
            <span>{formatDate(user?.createdAt)}</span>
          </div>
          <div className="stat-item">
            <strong>Last login</strong>
            <span>{formatDateTime(user?.lastLoginAt)}</span>
          </div>
        </div>
      </DashboardCard>

      <DashboardCard eyebrow="Productivity" title="Task momentum">
        <div className="stat-grid">
          <div className="stat-item">
            <strong>Total tasks</strong>
            <span>{taskOverview.stats.totalTasks}</span>
          </div>
          <div className="stat-item">
            <strong>Pending</strong>
            <span>{taskOverview.stats.pendingTasks}</span>
          </div>
          <div className="stat-item">
            <strong>Completion</strong>
            <span>{taskOverview.stats.completionPercentage}%</span>
          </div>
        </div>
      </DashboardCard>
    </section>

    <section className="dashboard-grid">

      {/* 🔥 Analytics Chart */}
    <DashboardCard eyebrow="Analytics" title="Task Completion">
  {taskChartData.every(item => item.value === 0) ? (
    <p className="message info">
      No tasks yet. Start adding tasks to see analytics 🚀
    </p>
  ) : (
    <PieChart width={400} height={350}>
      <Pie
        data={taskChartData}
        dataKey="value"
        nameKey="name"
        outerRadius={120}
        label
      >
        <Cell fill="#00C49F" />
        <Cell fill="#FF8042" />
      </Pie>
      <Tooltip />
      <Legend />
    </PieChart>
  )}
</DashboardCard>
      
<DashboardCard eyebrow="Analytics" title="Expense Summary">
  {expenseChartData.length === 0 ? (
    <p className="message info">
      No expenses added. Track your spending to see insights 💸
    </p>
  ) : (
    <PieChart width={400} height={350}>
      <Pie
        data={expenseChartData}
        dataKey="value"
        nameKey="name"
        outerRadius={120}
      >
        {expenseChartData.map((entry, index) => (
          <Cell
            key={`cell-${index}`}
            fill={["#0088FE", "#00C49F", "#FFBB28", "#FF8042"][index % 4]}
          />
        ))}
      </Pie>
      <Tooltip formatter={(value) => `₹${value}`} />
      <Legend />
    </PieChart>
  )}
</DashboardCard>

<DashboardCard eyebrow="Analytics" title="Habit Streak">
  {habitChartData.length === 0 ? (
    <p className="message info">
      No habits yet. Build streaks to unlock analytics 🔥
    </p>
  ) : (
    <PieChart width={350} height={350}>
      <Pie
        data={habitChartData}
        dataKey="value"
        nameKey="name"
        outerRadius={120}
      >
        {habitChartData.map((entry, index) => (
          <Cell
            key={`cell-${index}`}
            fill={["#8884d8", "#82ca9d", "#ffc658", "#ff7f50"][index % 4]}
          />
        ))}
      </Pie>
      <Tooltip />
      <Legend />
    </PieChart>
  )}
</DashboardCard>

      <DashboardCard eyebrow="Focus" title="Upcoming deadlines">
        {isLoadingTasks ? (
          <p className="message info">Loading your task focus...</p>
        ) : null}

        {taskOverview.tasks.length ? (
          <div className="task-list">
            {taskOverview.tasks.map((task) => (
              <TaskCard key={task.id} compact task={task} />
            ))}
          </div>
        ) : (
          <EmptyState
            description="Create a few tasks to start seeing upcoming deadlines and reminders here."
            title="No upcoming tasks"
          />
        )}
      </DashboardCard>

      {quickLinks.map((link) => (
        <DashboardCard key={link.to} eyebrow="Workspace" title={link.title}>
          <p className="muted">{link.description}</p>
          <Link className="button ghost" to={link.to}>
            Open
          </Link>
        </DashboardCard>
      ))}
    </section>
  </div>
);
}

export default Dashboard;
