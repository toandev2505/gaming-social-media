import { AdminGuard } from "@/modules/auth/views/AdminGuard";
import { AdminGameCategoriesView } from "@/modules/game-categories/views/AdminGameCategoriesView";

export default function AdminGameCategoriesPage() {
  return (
    <AdminGuard>
      <AdminGameCategoriesView />
    </AdminGuard>
  );
}
