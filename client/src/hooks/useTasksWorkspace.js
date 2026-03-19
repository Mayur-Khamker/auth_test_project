import { useDeferredValue, useEffect, useMemo, useState } from "react";

import {
  createTask as createTaskRequest,
  deleteTask as deleteTaskRequest,
  getTasks as getTasksRequest,
  updateTask as updateTaskRequest,
  updateTaskStatus as updateTaskStatusRequest,
} from "../services/taskService";
import { defaultTaskFilters, emptyTaskStats, normalizeTaskFilters } from "../utils/taskUtils";

function useTasksWorkspace(initialFilters = {}) {
  const [filters, setFilters] = useState(normalizeTaskFilters({ ...defaultTaskFilters, ...initialFilters }));
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(emptyTaskStats);
  const [meta, setMeta] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);
  const deferredSearch = useDeferredValue(filters.search);

  const activeFilters = useMemo(
    () => ({
      ...filters,
      search: deferredSearch,
    }),
    [deferredSearch, filters],
  );

  useEffect(() => {
    let isMounted = true;

    const loadTasks = async () => {
      try {
        setIsLoading(true);
        setError("");
        const response = await getTasksRequest(activeFilters);

        if (!isMounted) {
          return;
        }

        setTasks(response.data.tasks || []);
        setStats(response.data.stats || emptyTaskStats);
        setMeta(response.meta || null);
      } catch (apiError) {
        if (isMounted) {
          setError(apiError.message);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadTasks();

    return () => {
      isMounted = false;
    };
  }, [
    activeFilters.category,
    activeFilters.dueSoon,
    activeFilters.priority,
    activeFilters.search,
    activeFilters.sortBy,
    activeFilters.sortOrder,
    activeFilters.status,
    activeFilters.tags,
    refreshCount,
  ]);

  const refreshTasks = () => {
    setRefreshCount((current) => current + 1);
  };

  const updateFilters = (updater) => {
    setFilters((current) =>
      normalizeTaskFilters(typeof updater === "function" ? updater(current) : updater),
    );
  };

  const resetFilters = () => {
    setFilters({ ...defaultTaskFilters });
  };

  const runMutation = async (request) => {
    setIsMutating(true);

    try {
      const response = await request();
      refreshTasks();
      return response;
    } finally {
      setIsMutating(false);
    }
  };

  const createTask = (payload) => runMutation(() => createTaskRequest(payload));
  const updateTask = (taskId, payload) => runMutation(() => updateTaskRequest(taskId, payload));
  const deleteTask = (taskId) => runMutation(() => deleteTaskRequest(taskId));
  const updateTaskStatus = (taskId, status) =>
    runMutation(() => updateTaskStatusRequest(taskId, status));

  return {
    createTask,
    deleteTask,
    error,
    filters,
    isLoading,
    isMutating,
    meta,
    refreshTasks,
    resetFilters,
    setTasks,
    stats,
    tasks,
    updateFilters,
    updateTask,
    updateTaskStatus,
  };
}

export default useTasksWorkspace;
