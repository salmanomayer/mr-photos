import { AdminLayout } from "@/components/AdminLayout";
import { CategoryManager } from "@/components/CategoryManager";

export default function AdminCategories() {
  return (
    <AdminLayout>
      <div className="max-w-4xl">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">Manage Categories</h1>
          <p className="text-muted-foreground">
            Create and organize categories for your photo collection
          </p>
        </div>
        <CategoryManager />
      </div>
    </AdminLayout>
  );
}
