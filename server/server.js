const http = require("http");

const app = require("./app");
const connectDB = require("./config/db");
const env = require("./config/env");

let server;

const startServer = async () => {
  await connectDB();

  server = http.createServer(app);
  server.listen(env.port, () => {
    console.log(`Server running on port ${env.port}`);
  });
};

const shutdown = (signal, error) => {
  if (error) {
    console.error(`${signal}:`, error);
  } else {
    console.log(`Received ${signal}, shutting down gracefully`);
  }

  if (!server) {
    process.exit(error ? 1 : 0);
  }

  server.close(() => {
    process.exit(error ? 1 : 0);
  });

  setTimeout(() => {
    process.exit(1);
  }, 10000).unref();
};

process.on("SIGINT", () => {
  shutdown("SIGINT");
});

process.on("SIGTERM", () => {
  shutdown("SIGTERM");
});

process.on("unhandledRejection", (error) => {
  shutdown("unhandledRejection", error);
});

process.on("uncaughtException", (error) => {
  shutdown("uncaughtException", error);
});

startServer().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
