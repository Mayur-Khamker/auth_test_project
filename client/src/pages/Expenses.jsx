import { useEffect, useState } from "react";

import Alert from "../components/Alert";
import ConfirmDialog from "../components/ConfirmDialog";
import DashboardCard from "../components/DashboardCard";
import EmptyState from "../components/EmptyState";
import useAuth from "../hooks/useAuth";
import {
  createExpense,
  deleteExpense,
  getExpenses,
  updateExpense,
} from "../services/expenseService";
import { mapApiFieldErrors } from "../utils/forms";
import { formatCurrency, formatDate } from "../utils/formatters";
import {
  buildExpensePayload,
  expenseCategories,
  expenseFormData,
  mapExpenseToFormData,
  validateExpenseForm,
} from "../utils/productivityUtils";

function Expenses() {
  const { setNotice } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState({
    averageSpend: 0,
    currentMonthSpend: 0,
    topCategory: "No category yet",
    totalSpent: 0,
    transactionCount: 0,
  });
  const [filters, setFilters] = useState({
    category: "",
    month: "",
    search: "",
  });
  const [formData, setFormData] = useState(expenseFormData);
  const [editingExpense, setEditingExpense] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);
  const [pendingDeleteExpense, setPendingDeleteExpense] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const loadExpenses = async () => {
      try {
        setIsLoading(true);
        setError("");
        const response = await getExpenses(filters);

        if (!isMounted) {
          return;
        }

        setExpenses(response.data.expenses || []);
        setSummary(
          response.data.summary || {
            averageSpend: 0,
            currentMonthSpend: 0,
            topCategory: "No category yet",
            totalSpent: 0,
            transactionCount: 0,
          },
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

    loadExpenses();

    return () => {
      isMounted = false;
    };
  }, [filters]);

  const resetEditor = () => {
    setEditingExpense(null);
    setFormData(expenseFormData());
    setFieldErrors({});
    setFormError("");
  };

  const handleFilterChange = (event) => {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: "" }));
    setFormError("");
  };

  const refreshExpenses = () => {
    setFilters((current) => ({ ...current }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validateExpenseForm(formData);

    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setIsMutating(true);

    try {
      if (editingExpense) {
        await updateExpense(editingExpense.id, buildExpensePayload(formData));
        setNotice({ type: "success", message: "Expense updated successfully." });
      } else {
        await createExpense(buildExpensePayload(formData));
        setNotice({ type: "success", message: "Expense recorded successfully." });
      }

      resetEditor();
      refreshExpenses();
    } catch (apiError) {
      setFieldErrors(mapApiFieldErrors(apiError.details));
      setFormError(apiError.message);
    } finally {
      setIsMutating(false);
    }
  };

  const handleDeleteExpense = async () => {
    if (!pendingDeleteExpense) {
      return;
    }

    setIsMutating(true);

    try {
      await deleteExpense(pendingDeleteExpense.id);
      setNotice({ type: "success", message: "Expense deleted successfully." });
      setPendingDeleteExpense(null);
      refreshExpenses();

      if (editingExpense?.id === pendingDeleteExpense.id) {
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
          <span className="eyebrow">Expenses</span>
          <h2>Keep your spending visible and intentional.</h2>
          <p>
            Record daily expenses, spot patterns by category, and get quick summaries of
            where your money is going without leaving the dashboard.
          </p>
        </div>
      </section>

      <section className="task-summary-grid">
        <article className="card summary-card">
          <span className="card-tag">Total spent</span>
          <strong>{formatCurrency(summary.totalSpent)}</strong>
        </article>
        <article className="card summary-card">
          <span className="card-tag">This month</span>
          <strong>{formatCurrency(summary.currentMonthSpend)}</strong>
        </article>
        <article className="card summary-card">
          <span className="card-tag">Transactions</span>
          <strong>{summary.transactionCount}</strong>
        </article>
        <article className="card summary-card">
          <span className="card-tag">Top category</span>
          <strong>{summary.topCategory}</strong>
        </article>
      </section>

      {error ? <Alert message={error} title="Unable to load expenses" variant="error" /> : null}

      <section className="task-workspace">
        <DashboardCard
          eyebrow={editingExpense ? "Editing" : "Track"}
          title={editingExpense ? "Update expense" : "Record a new expense"}
        >
          <form className="form" onSubmit={handleSubmit}>
            <div className="task-form-grid">
              <label className={`field ${fieldErrors.amount ? "has-error" : ""}`}>
                <span>Amount</span>
                <input
                  min="0"
                  name="amount"
                  onChange={handleFormChange}
                  placeholder="125.50"
                  step="0.01"
                  type="number"
                  value={formData.amount}
                />
                {fieldErrors.amount ? <small className="field-error">{fieldErrors.amount}</small> : null}
              </label>

              <label className={`field ${fieldErrors.category ? "has-error" : ""}`}>
                <span>Category</span>
                <select
                  className="select-field"
                  name="category"
                  onChange={handleFormChange}
                  value={formData.category}
                >
                  {expenseCategories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                {fieldErrors.category ? (
                  <small className="field-error">{fieldErrors.category}</small>
                ) : null}
              </label>
            </div>

            <label className={`field ${fieldErrors.description ? "has-error" : ""}`}>
              <span>Description</span>
              <input
                name="description"
                onChange={handleFormChange}
                placeholder="Lunch with the design team"
                value={formData.description}
              />
              {fieldErrors.description ? (
                <small className="field-error">{fieldErrors.description}</small>
              ) : null}
            </label>

            <label className={`field ${fieldErrors.date ? "has-error" : ""}`}>
              <span>Date</span>
              <input name="date" onChange={handleFormChange} type="date" value={formData.date} />
              {fieldErrors.date ? <small className="field-error">{fieldErrors.date}</small> : null}
            </label>

            {formError ? (
              <Alert message={formError} title="Unable to save expense" variant="error" />
            ) : null}

            <div className="inline-actions">
              <button className="button" type="submit" disabled={isMutating}>
                {isMutating ? "Saving..." : editingExpense ? "Update expense" : "Record expense"}
              </button>
              {editingExpense ? (
                <button className="button ghost" type="button" onClick={resetEditor} disabled={isMutating}>
                  Cancel editing
                </button>
              ) : null}
            </div>
          </form>
        </DashboardCard>

        <DashboardCard eyebrow="Ledger" title="Filter and review expenses">
          <form className="task-filter-form" onSubmit={(event) => event.preventDefault()}>
            <div className="task-filter-grid">
              <label className="field task-search-field">
                <span>Search</span>
                <input
                  name="search"
                  onChange={handleFilterChange}
                  placeholder="Search descriptions or categories"
                  value={filters.search}
                />
              </label>
              <label className="field">
                <span>Category</span>
                <select
                  className="select-field"
                  name="category"
                  onChange={handleFilterChange}
                  value={filters.category}
                >
                  <option value="">All categories</option>
                  {expenseCategories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Month</span>
                <input name="month" onChange={handleFilterChange} type="month" value={filters.month} />
              </label>
            </div>
          </form>

          {isLoading ? <p className="message info">Loading expenses...</p> : null}

          {expenses.length ? (
            <div className="expense-list">
              {expenses.map((expense) => (
                <article className="card expense-card" key={expense.id}>
                  <div className="expense-copy">
                    <div>
                      <strong>{expense.category}</strong>
                      <span>{expense.description || "No description provided."}</span>
                    </div>
                    <div className="expense-figure">
                      <strong>{formatCurrency(expense.amount)}</strong>
                      <span>{formatDate(expense.date)}</span>
                    </div>
                  </div>
                  <div className="task-actions">
                    <button
                      className="button ghost"
                      type="button"
                      onClick={() => {
                        setEditingExpense(expense);
                        setFormData(mapExpenseToFormData(expense));
                        setFieldErrors({});
                        setFormError("");
                      }}
                    >
                      Edit
                    </button>
                    <button
                      className="button ghost danger-outline"
                      type="button"
                      onClick={() => setPendingDeleteExpense(expense)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              description="Record a few expenses to start seeing spending trends."
              title="No expenses found"
            />
          )}
        </DashboardCard>
      </section>

      {pendingDeleteExpense ? (
        <ConfirmDialog
          confirmLabel="Delete expense"
          description={`Delete this ${formatCurrency(pendingDeleteExpense.amount)} expense entry?`}
          isLoading={isMutating}
          onCancel={() => setPendingDeleteExpense(null)}
          onConfirm={handleDeleteExpense}
          title="Delete expense"
          variant="danger"
        />
      ) : null}
    </div>
  );
}

export default Expenses;
