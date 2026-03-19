const formatDate = (value, options = {}) => {
  if (!value) {
    return "Unavailable";
  }

  return new Date(value).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...options,
  });
};

const formatCurrency = (value, currency = "USD") =>
  new Intl.NumberFormat(undefined, {
    currency,
    maximumFractionDigits: 2,
    style: "currency",
  }).format(Number(value || 0));

const formatDateTime = (value) => {
  if (!value) {
    return "Unavailable";
  }

  return new Date(value).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const formatMonthLabel = (monthKey) => {
  if (!monthKey) {
    return "Unavailable";
  }

  const [year, month] = String(monthKey).split("-").map(Number);

  if (!year || !month) {
    return "Unavailable";
  }

  return new Date(year, month - 1, 1).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
};

const toDateInputValue = (value) => {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  const offset = date.getTimezoneOffset() * 60 * 1000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 10);
};

const toDateTimeLocalValue = (value) => {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  const offset = date.getTimezoneOffset() * 60 * 1000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
};

export {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatMonthLabel,
  toDateInputValue,
  toDateTimeLocalValue,
};
