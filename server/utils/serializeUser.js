const serializeUser = (user) => ({
  id: String(user._id || user.id),
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
  lastLoginAt: user.lastLoginAt || null,
  updatedAt: user.updatedAt,
});

module.exports = serializeUser;
