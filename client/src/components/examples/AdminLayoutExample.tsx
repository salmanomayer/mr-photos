import { AdminLayout } from "../AdminLayout";
import { Card } from "@/components/ui/card";

export default function AdminLayoutExample() {
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome to your photo management admin panel
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6">
            <p className="text-sm text-muted-foreground mb-1">Total Photos</p>
            <p className="text-3xl font-bold">2,450</p>
          </Card>
          <Card className="p-6">
            <p className="text-sm text-muted-foreground mb-1">Categories</p>
            <p className="text-3xl font-bold">12</p>
          </Card>
          <Card className="p-6">
            <p className="text-sm text-muted-foreground mb-1">Published</p>
            <p className="text-3xl font-bold">1,823</p>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
