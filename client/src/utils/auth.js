const decodeJwtPayload = (token) => {
  if (!token) {
    return null;
  }

  try {
    const payload = token.split(".")[1];
    const normalizedPayload = payload
      .replace(/-/g, "+")
      .replace(/_/g, "/")
      .padEnd(Math.ceil(payload.length / 4) * 4, "=");
    const decodedPayload = window.atob(normalizedPayload);
    return JSON.parse(decodedPayload);
  } catch (_error) {
    return null;
  }
};

const getTokenExpiry = (token) => {
  const payload = decodeJwtPayload(token);
  return payload?.exp ? new Date(payload.exp * 1000).toISOString() : null;
};

const isTokenExpired = (token, offsetMs = 15000) => {
  const expiry = getTokenExpiry(token);

  if (!expiry) {
    return true;
  }

  return new Date(expiry).getTime() <= Date.now() + offsetMs;
};

export { decodeJwtPayload, getTokenExpiry, isTokenExpired };
