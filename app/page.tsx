import { AdminPanel } from "./admin-panel";
import { requireAdmin } from "@/lib/require-admin";

export default async function HomePage() {
  await requireAdmin();
  return <AdminPanel initialPage="Dashboard" />;
}
