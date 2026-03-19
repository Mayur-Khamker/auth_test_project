import DashboardCard from "./DashboardCard";
import {
  taskCategories,
  taskPriorities,
  taskSortOptions,
  taskStatuses,
} from "../utils/taskUtils";

function TaskFilters({ filters, isLoading = false, onChange, onReset, onSubmit }) {
  return (
    <DashboardCard eyebrow="Focus" title="Search, filter, and sort your work">
      <form className="task-filter-form" onSubmit={onSubmit}>
        <div className="task-filter-grid">
          <label className="field task-search-field">
            <span>Search</span>
            <input
              name="search"
              onChange={onChange}
              placeholder="Search titles, descriptions, categories, or tags"
              value={filters.search}
            />
          </label>

          <label className="field">
            <span>Status</span>
            <select className="select-field" name="status" onChange={onChange} value={filters.status}>
              <option value="">All statuses</option>
              {taskStatuses.map((statusOption) => (
                <option key={statusOption.value} value={statusOption.value}>
                  {statusOption.label}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Priority</span>
            <select
              className="select-field"
              name="priority"
              onChange={onChange}
              value={filters.priority}
            >
              <option value="">All priorities</option>
              {taskPriorities.map((priorityOption) => (
                <option key={priorityOption.value} value={priorityOption.value}>
                  {priorityOption.label}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Category</span>
            <select
              className="select-field"
              name="category"
              onChange={onChange}
              value={filters.category}
            >
              <option value="">All categories</option>
              {taskCategories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Tags</span>
            <input
              name="tags"
              onChange={onChange}
              placeholder="planning, urgent"
              value={filters.tags}
            />
          </label>

          <label className="field">
            <span>Due dates</span>
            <select
              className="select-field"
              name="dueSoon"
              onChange={onChange}
              value={String(filters.dueSoon)}
            >
              <option value="false">All deadlines</option>
              <option value="true">Due soon only</option>
            </select>
          </label>

          <label className="field">
            <span>Sort by</span>
            <select className="select-field" name="sortBy" onChange={onChange} value={filters.sortBy}>
              {taskSortOptions.map((sortOption) => (
                <option key={sortOption.value} value={sortOption.value}>
                  {sortOption.label}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Order</span>
            <select
              className="select-field"
              name="sortOrder"
              onChange={onChange}
              value={filters.sortOrder}
            >
              <option value="asc">Ascending</option>
              <option value="desc">Descending</option>
            </select>
          </label>
        </div>

        <div className="inline-actions">
          <button className="button" type="submit" disabled={isLoading}>
            {isLoading ? "Applying..." : "Apply filters"}
          </button>
          <button className="button ghost" type="button" onClick={onReset} disabled={isLoading}>
            Reset
          </button>
        </div>
      </form>
    </DashboardCard>
  );
}

export default TaskFilters;
