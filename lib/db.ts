import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL belum diatur. Isi di file .env.local lalu restart server.");
}

const globalForPostgres = globalThis as typeof globalThis & { learningPool?: Pool };

export const db = globalForPostgres.learningPool ?? new Pool({
  connectionString,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});

if (process.env.NODE_ENV !== "production") globalForPostgres.learningPool = db;
