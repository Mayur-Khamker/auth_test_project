const mapApiFieldErrors = (details = []) =>
  details.reduce((errors, item) => {
    if (item.field) {
      errors[item.field] = item.message;
    }

    return errors;
  }, {});

export { mapApiFieldErrors };
