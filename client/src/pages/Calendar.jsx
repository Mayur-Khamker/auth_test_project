import { useEffect, useMemo, useState } from "react";

import Alert from "../components/Alert";
import ConfirmDialog from "../components/ConfirmDialog";
import DashboardCard from "../components/DashboardCard";
import EmptyState from "../components/EmptyState";
import useAuth from "../hooks/useAuth";
import {
  createCalendarEvent,
  deleteCalendarEvent,
  getCalendarData,
  updateCalendarEvent,
} from "../services/calendarService";
import { mapApiFieldErrors } from "../utils/forms";
import { formatDateTime, formatMonthLabel } from "../utils/formatters";
import {
  buildCalendarEventPayload,
  buildCalendarGrid,
  calendarEventFormData,
  getMonthKey,
  mapCalendarEventToFormData,
  shiftMonthKey,
  validateCalendarEventForm,
} from "../utils/productivityUtils";

const itemTypeLabels = {
  event: "Event",
  goal: "Goal",
  habit: "Habit",
  task: "Task",
};

function Calendar() {
  const { setNotice } = useAuth();
  const [monthKey, setMonthKey] = useState(getMonthKey());
  const [calendarDays, setCalendarDays] = useState([]);
  const [events, setEvents] = useState([]);
  const [summary, setSummary] = useState({
    eventCount: 0,
    goalDeadlineCount: 0,
    habitCheckIns: 0,
    taskCount: 0,
  });
  const [selectedDate, setSelectedDate] = useState(`${getMonthKey()}-01`);
  const [formData, setFormData] = useState(calendarEventFormData);
  const [editingEvent, setEditingEvent] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);
  const [pendingDeleteEvent, setPendingDeleteEvent] = useState(null);
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const loadCalendar = async () => {
      try {
        setIsLoading(true);
        setError("");
        const response = await getCalendarData(monthKey);

        if (!isMounted) {
          return;
        }

        const nextCalendarDays = response.data.calendar?.days || [];
        setCalendarDays(nextCalendarDays);
        setEvents(response.data.events || []);
        setSummary(
          response.data.summary || {
            eventCount: 0,
            goalDeadlineCount: 0,
            habitCheckIns: 0,
            taskCount: 0,
          },
        );

        const todayKey = new Date().toISOString().slice(0, 10);
        const defaultSelectedDate = nextCalendarDays.find((day) => day.date === todayKey)?.date
          || nextCalendarDays[0]?.date
          || `${monthKey}-01`;
        setSelectedDate((current) =>
          current && nextCalendarDays.some((day) => day.date === current)
            ? current
            : defaultSelectedDate,
        );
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

    loadCalendar();

    return () => {
      isMounted = false;
    };
  }, [monthKey, refreshCount]);

  useEffect(() => {
    if (!editingEvent && selectedDate) {
      setFormData((current) => ({
        ...current,
        date: current.date || `${selectedDate}T09:00`,
      }));
    }
  }, [editingEvent, selectedDate]);

  const calendarGrid = useMemo(() => buildCalendarGrid(calendarDays, monthKey), [calendarDays, monthKey]);
  const selectedDay = useMemo(
    () => calendarDays.find((day) => day.date === selectedDate) || { date: selectedDate, items: [] },
    [calendarDays, selectedDate],
  );
  const selectedEventDetails = useMemo(
    () =>
      events.filter((event) => {
        const startDate = event.date?.slice(0, 10);
        const endDate = event.endDate?.slice(0, 10) || startDate;

        return startDate && selectedDate >= startDate && selectedDate <= endDate;
      }),
    [events, selectedDate],
  );

  const refreshMonth = () => {
    setRefreshCount((current) => current + 1);
  };

  const resetEditor = () => {
    setEditingEvent(null);
    setFormData({
      ...calendarEventFormData(),
      date: selectedDate ? `${selectedDate}T09:00` : "",
    });
    setFieldErrors({});
    setFormError("");
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: "" }));
    setFormError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validateCalendarEventForm(formData);

    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setIsMutating(true);

    try {
      if (editingEvent) {
        await updateCalendarEvent(editingEvent.id, buildCalendarEventPayload(formData));
        setNotice({ type: "success", message: "Calendar event updated successfully." });
      } else {
        await createCalendarEvent(buildCalendarEventPayload(formData));
        setNotice({ type: "success", message: "Calendar event created successfully." });
      }

      resetEditor();
      refreshMonth();
    } catch (apiError) {
      setFieldErrors(mapApiFieldErrors(apiError.details));
      setFormError(apiError.message);
    } finally {
      setIsMutating(false);
    }
  };

  const handleDeleteEvent = async () => {
    if (!pendingDeleteEvent) {
      return;
    }

    setIsMutating(true);

    try {
      await deleteCalendarEvent(pendingDeleteEvent.id);
      setNotice({ type: "success", message: "Calendar event deleted successfully." });
      setPendingDeleteEvent(null);
      refreshMonth();

      if (editingEvent?.id === pendingDeleteEvent.id) {
        resetEditor();
      }
    } catch (apiError) {
      setNotice({ type: "error", message: apiError.message });
    } finally {
      setIsMutating(false);
    }
  };

  return (
    <div className="dashboard-page">
      <section className="hero-banner task-hero">
        <div className="hero-banner-copy">
          <span className="eyebrow">Calendar</span>
          <h2>See your commitments across the month at a glance.</h2>
          <p>
            Combine task deadlines, habit check-ins, personal events, and goal deadlines
            into a single planner view so your schedule stays coherent.
          </p>
        </div>
        <div className="inline-actions">
          <button className="button ghost" type="button" onClick={() => setMonthKey(shiftMonthKey(monthKey, -1))}>
            Previous month
          </button>
          <button className="button" type="button" onClick={() => setMonthKey(shiftMonthKey(monthKey, 1))}>
            Next month
          </button>
        </div>
      </section>

      <section className="task-summary-grid">
        <article className="card summary-card">
          <span className="card-tag">Tasks due</span>
          <strong>{summary.taskCount}</strong>
        </article>
        <article className="card summary-card">
          <span className="card-tag">Habit check-ins</span>
          <strong>{summary.habitCheckIns}</strong>
        </article>
        <article className="card summary-card">
          <span className="card-tag">Events</span>
          <strong>{summary.eventCount}</strong>
        </article>
        <article className="card summary-card">
          <span className="card-tag">Goal deadlines</span>
          <strong>{summary.goalDeadlineCount}</strong>
        </article>
      </section>

      {error ? <Alert message={error} title="Unable to load calendar" variant="error" /> : null}

      <section className="board-layout calendar-layout">
        <DashboardCard eyebrow="Planner" title={formatMonthLabel(monthKey)}>
          {isLoading ? <p className="message info">Loading calendar...</p> : null}

          <div className="calendar-grid-head">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((label) => (
              <span key={label}>{label}</span>
            ))}
          </div>

          <div className="calendar-grid">
            {calendarGrid.map((day, index) =>
              day ? (
                <button
                  className={`calendar-cell ${selectedDate === day.date ? "is-selected" : ""}`}
                  key={day.date}
                  type="button"
                  onClick={() => setSelectedDate(day.date)}
                >
                  <span className="calendar-cell-date">{Number(day.date.slice(-2))}</span>
                  <div className="calendar-cell-items">
                    {day.items.slice(0, 3).map((item) => (
                      <span className={`calendar-item calendar-item-${item.type}`} key={`${item.type}-${item.id}`}>
                        {item.title}
                      </span>
                    ))}
                    {day.items.length > 3 ? <small>+{day.items.length - 3} more</small> : null}
                  </div>
                </button>
              ) : (
                <div className="calendar-cell is-empty" key={`empty-${index}`} />
              ),
            )}
          </div>
        </DashboardCard>

        <div className="task-groups">
          <DashboardCard eyebrow="Agenda" title={selectedDate || "Selected day"}>
            {selectedDay.items?.length ? (
              <div className="agenda-list">
                {selectedDay.items.map((item) => (
                  <article className="agenda-item" key={`${item.type}-${item.id}`}>
                    <div>
                      <strong>{item.title}</strong>
                      <span>{itemTypeLabels[item.type] || item.type}</span>
                    </div>
                    <span className={`task-chip calendar-item-${item.type}`}>
                      {itemTypeLabels[item.type] || item.type}
                    </span>
                  </article>
                ))}
              </div>
            ) : (
              <EmptyState
                description="This day is clear right now. Add an event or pick another date."
                title="Nothing scheduled"
              />
            )}
          </DashboardCard>

          <DashboardCard eyebrow={editingEvent ? "Editing" : "Event"} title={editingEvent ? "Update event" : "Create personal event"}>
            <form className="form" onSubmit={handleSubmit}>
              <label className={`field ${fieldErrors.title ? "has-error" : ""}`}>
                <span>Title</span>
                <input
                  name="title"
                  onChange={handleFormChange}
                  placeholder="Doctor appointment"
                  value={formData.title}
                />
                {fieldErrors.title ? <small className="field-error">{fieldErrors.title}</small> : null}
              </label>

              <label className={`field ${fieldErrors.description ? "has-error" : ""}`}>
                <span>Description</span>
                <textarea
                  name="description"
                  onChange={handleFormChange}
                  placeholder="Add useful context for the event."
                  rows={4}
                  value={formData.description}
                />
                {fieldErrors.description ? (
                  <small className="field-error">{fieldErrors.description}</small>
                ) : null}
              </label>

              <label className={`field ${fieldErrors.date ? "has-error" : ""}`}>
                <span>Start</span>
                <input
                  name="date"
                  onChange={handleFormChange}
                  type="datetime-local"
                  value={formData.date}
                />
                {fieldErrors.date ? <small className="field-error">{fieldErrors.date}</small> : null}
              </label>

              <label className={`field ${fieldErrors.endDate ? "has-error" : ""}`}>
                <span>End</span>
                <input
                  name="endDate"
                  onChange={handleFormChange}
                  type="datetime-local"
                  value={formData.endDate}
                />
                {fieldErrors.endDate ? <small className="field-error">{fieldErrors.endDate}</small> : null}
              </label>

              {formError ? <Alert message={formError} title="Unable to save event" variant="error" /> : null}

              <div className="inline-actions">
                <button className="button" type="submit" disabled={isMutating}>
                  {isMutating ? "Saving..." : editingEvent ? "Update event" : "Create event"}
                </button>
                {editingEvent ? (
                  <button className="button ghost" type="button" onClick={resetEditor} disabled={isMutating}>
                    Cancel editing
                  </button>
                ) : null}
              </div>
            </form>
          </DashboardCard>

          <DashboardCard eyebrow="Personal events" title="Manage scheduled events">
            {events.length ? (
              <div className="agenda-list">
                {selectedEventDetails.length ? (
                  selectedEventDetails.map((event) => (
                    <article className="agenda-item" key={event.id}>
                      <div>
                        <strong>{event.title}</strong>
                        <span>{formatDateTime(event.date)}</span>
                      </div>
                      <div className="task-actions">
                        <button
                          className="button ghost"
                          type="button"
                          onClick={() => {
                            setEditingEvent(event);
                            setFormData(mapCalendarEventToFormData(event));
                            setFieldErrors({});
                            setFormError("");
                          }}
                        >
                          Edit
                        </button>
                        <button
                          className="button ghost danger-outline"
                          type="button"
                          onClick={() => setPendingDeleteEvent(event)}
                        >
                          Delete
                        </button>
                      </div>
                    </article>
                  ))
                ) : (
                  <EmptyState
                    description="No personal events are scheduled for this date yet."
                    title="No events on selected day"
                  />
                )}
              </div>
            ) : (
              <EmptyState
                description="Create a personal event to start using the planner."
                title="No calendar events yet"
              />
            )}
          </DashboardCard>
        </div>
      </section>

      {pendingDeleteEvent ? (
        <ConfirmDialog
          confirmLabel="Delete event"
          description={`Delete "${pendingDeleteEvent.title}" from your calendar?`}
          isLoading={isMutating}
          onCancel={() => setPendingDeleteEvent(null)}
          onConfirm={handleDeleteEvent}
          title="Delete event"
          variant="danger"
        />
      ) : null}
    </div>
  );
}

export default Calendar;
