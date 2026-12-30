import { redirect } from "next/navigation";
import { getCurrentAccount } from "@/lib/auth";

export async function requireAdmin() {
  const account = await getCurrentAccount();
  if (!account) redirect("/login");
  return account;
}

export async function requireAdminApi() {
  const account = await getCurrentAccount();
  return account ?? Response.json({ error: "Login Admin diperlukan." }, { status: 401 });
}
