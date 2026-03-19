const serializeCalendarEvent = (event) => ({
  id: String(event._id || event.id),
  title: event.title,
  description: event.description || "",
  date: event.date,
  endDate: event.endDate || null,
  createdAt: event.createdAt,
  updatedAt: event.updatedAt,
});

module.exports = serializeCalendarEvent;
