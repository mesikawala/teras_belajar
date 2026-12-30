import { Pool } from "pg";

const globalForPostgres = globalThis as typeof globalThis & { learningPool?: Pool };

function getPool() {
  if (globalForPostgres.learningPool) return globalForPostgres.learningPool;

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL belum diatur. Tambahkan sebagai environment variable lalu coba lagi.");
  }

  const pool = new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
  });

  globalForPostgres.learningPool = pool;
  return pool;
}

// Delay database configuration until a request actually queries PostgreSQL.
// This lets Next.js inspect and build API routes without production secrets.
export const db = new Proxy({} as Pool, {
  get(_target, property) {
    const pool = getPool();
    const value = Reflect.get(pool, property, pool);
    return typeof value === "function" ? value.bind(pool) : value;
  },
});
