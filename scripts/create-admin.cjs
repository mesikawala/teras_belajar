const fs = require("node:fs");
const crypto = require("node:crypto");
const readline = require("node:readline/promises");
const { Pool } = require("pg");

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${hash}`;
}

(async () => {
  const envLine = fs.readFileSync(".env.local", "utf8").split(/\r?\n/).find((line) => line.startsWith("DATABASE_URL="));
  const connectionString = envLine?.slice("DATABASE_URL=".length).trim().replace(/^['"]|['"]$/g, "");
  if (!connectionString) throw new Error("DATABASE_URL tidak ada di .env.local.");
  const terminal = readline.createInterface({ input: process.stdin, output: process.stdout });
  const username = (await terminal.question("Username Admin baru: ")).trim();
  if (!/^[A-Za-z0-9._-]{3,80}$/.test(username)) {
    terminal.close();
    throw new Error("Username harus 3–80 karakter: huruf, angka, titik, garis bawah, atau tanda hubung.");
  }
  const password = await terminal.question("Kata sandi (minimal 10 karakter): ");
  const confirm = await terminal.question("Ulangi kata sandi: ");
  terminal.close();
  if (password.length < 10) throw new Error("Kata sandi minimal 10 karakter.");
  if (password !== confirm) throw new Error("Kata sandi tidak sama.");

  const pool = new Pool({ connectionString });
  try {
    const exists = await pool.query("SELECT 1 FROM accounts WHERE account_type = 'ADMIN' LIMIT 1");
    if (exists.rowCount) throw new Error("Akun Admin sudah ada. Script ini hanya untuk membuat Admin pertama.");
    await pool.query("INSERT INTO accounts(username, password_hash, account_type) VALUES ($1, $2, 'ADMIN')", [username, hashPassword(password)]);
    console.log("Akun Admin berhasil dibuat. Database hanya menyimpan hash kata sandi.");
  } finally {
    await pool.end();
  }
})().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
