const getClientIp = (req) => {
  const forwardedFor = req.headers["x-forwarded-for"];

  if (typeof forwardedFor === "string" && forwardedFor.length > 0) {
    return forwardedFor.split(",")[0].trim();
  }

  return req.ip || req.socket?.remoteAddress || "Unknown";
};

const getRequestMeta = (req) => ({
  ipAddress: getClientIp(req),
  userAgent: req.get("user-agent") || "Unknown device",
});

module.exports = {
  getRequestMeta,
};
