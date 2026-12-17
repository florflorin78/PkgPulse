import mysql from "mysql2/promise";

// the pool keeps a few connections open and lends them to the requests
export const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "pkgpulse",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "pkgpulse",
  charset: "utf8mb4",
  // cloud databases (like TiDB Cloud) accept only encrypted connections
  ssl: process.env.DB_SSL === "true" ? { minVersion: "TLSv1.2", rejectUnauthorized: true } : undefined,
  waitForConnections: true,
  connectionLimit: 10,
  // do not wait forever when the database does not answer
  connectTimeout: 10000,
  // cloud databases close the connections that do nothing for a while
  enableKeepAlive: true,
});
