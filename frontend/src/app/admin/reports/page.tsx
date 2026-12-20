import { AdminGuard } from "@/modules/auth/views/AdminGuard";
import { AdminReportsView } from "@/modules/reports/views/AdminReportsView";

export default function AdminReportsPage() {
  return (
    <AdminGuard>
      <AdminReportsView />
    </AdminGuard>
  );
}