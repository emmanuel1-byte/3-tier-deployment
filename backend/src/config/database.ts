import knex from "knex";
import logger from "./logger";

const db = knex({
  client: "pg",
  connection: {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 5432,
    database: process.env.DB_NAME || "crud_app",
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD || "",
    ssl:{ rejectUnauthorized: false }
      // process.env.NODE_ENV === "production"
      //   ? { rejectUnauthorized: false }
      //   : false,
  },
  pool: {
    min: 2,
    max: 10,
    createTimeoutMillis: 3000,
    acquireTimeoutMillis: 30000,
    idleTimeoutMillis: 30000,
    reapIntervalMillis: 1000,
    createRetryIntervalMillis: 100,
  },
  acquireConnectionTimeout: 60000,
});

db.raw("SELECT 1")
  .then(() => logger.info("Database connected successfully"))
  .catch((err: Error) => logger.error("Database connection failed", { error: err.message }));

export default db;
