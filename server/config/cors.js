const AppError = require("../utils/AppError");
const env = require("./env");

const corsOptions = {
  credentials: true,
  origin(origin, callback) {
    if (!origin || env.clientUrls.length === 0 || env.clientUrls.includes(origin.trim())) {
      return callback(null, true);
    }

    return callback(
      new AppError(403, "This origin is not allowed to access the API", {
        code: "CORS_ORIGIN_DENIED",
      }),
    );
  },
};

module.exports = corsOptions;

