const sanitizeValue = (value, key = "") => {
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item, key));
  }

  if (value && typeof value === "object" && value.constructor === Object) {
    return Object.fromEntries(
      Object.entries(value).map(([childKey, childValue]) => [
        childKey,
        sanitizeValue(childValue, childKey),
      ]),
    );
  }

  if (typeof value === "string") {
    const withoutNullBytes = value.replace(/\0/g, "");
    const isPasswordField = key.toLowerCase().includes("password");
    return isPasswordField ? withoutNullBytes : withoutNullBytes.trim();
  }

  return value;
};

const sanitizeRequest = (req, _res, next) => {
  req.body = sanitizeValue(req.body);
  req.query = sanitizeValue(req.query);
  req.params = sanitizeValue(req.params);
  next();
};

module.exports = sanitizeRequest;

