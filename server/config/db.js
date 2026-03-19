const mongoose = require("mongoose");
const env = require("./env");

let listenersAttached = false;

const resolveDbName = () => {
  if (env.mongoDbName?.trim()) {
    return env.mongoDbName.trim();
  }

  try {
    const parsed = new URL(env.mongoUri);
    const pathName = parsed.pathname.replace(/^\//, "").trim();
    return pathName || "auth_system";
  } catch (_error) {
    return "auth_system";
  }
};

const connectDB = async () => {
  try {
    mongoose.set("strictQuery", true);

    await mongoose.connect(env.mongoUri, {
      dbName: resolveDbName(),
      serverSelectionTimeoutMS: 10000,
      autoIndex: !env.isProduction,
    });

    if (!listenersAttached) {
      mongoose.connection.on("error", (error) => {
        console.error(`MongoDB error: ${error.message}`);
      });

      mongoose.connection.on("disconnected", () => {
        console.warn("MongoDB disconnected");
      });

      listenersAttached = true;
    }

    console.log(`MongoDB connected: ${mongoose.connection.name}`);
    return mongoose.connection;
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
