import { AdminLayout } from "@/components/AdminLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, Images, FolderOpen } from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";

type ImageItem = { id: number; isPublished: boolean };
type CategoryItem = { id: number; name: string };

export default function AdminDashboard() {
  const { data: imagesData = [] } = useQuery<ImageItem[]>({
    queryKey: ["/api/images"],
    queryFn: async () => {
      const res = await fetch("/api/images");
      return res.json();
    },
  });

  const { data: categories = [] } = useQuery<CategoryItem[]>({
    queryKey: ["/api/categories"],
  });

  const images = Array.isArray(imagesData) ? imagesData : [];
  const totalPhotos = images.length;
  const publishedPhotos = images.filter((img: any) => img.isPublished).length;
  const pendingPhotos = totalPhotos - publishedPhotos;
  const categoriesCount = categories.length;
  const publishedPercent = totalPhotos > 0 ? Math.round((publishedPhotos / totalPhotos) * 100) : 0;

  return (
    <AdminLayout>
      <div className="space-y-4 md:space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold mb-2">Dashboard</h1>
          <p className="text-sm md:text-base text-muted-foreground">
            Welcome to your photo management admin panel
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="h-12 w-12 rounded-md bg-primary/10 flex items-center justify-center">
                <Images className="h-6 w-6 text-primary" />
              </div>
            </div>
            <p className="text-sm text-muted-foreground mb-1">Total Photos</p>
            <p className="text-3xl font-bold">{totalPhotos}</p>
            <p className="text-xs text-muted-foreground mt-1">All your photos</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="h-12 w-12 rounded-md bg-blue-600/10 flex items-center justify-center">
                <FolderOpen className="h-6 w-6 text-blue-600" />
              </div>
            </div>
            <p className="text-sm text-muted-foreground mb-1">Categories</p>
            <p className="text-3xl font-bold">{categoriesCount}</p>
            <p className="text-xs text-muted-foreground mt-1">Organization</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="h-12 w-12 rounded-md bg-green-600/10 flex items-center justify-center">
                <Upload className="h-6 w-6 text-green-600" />
              </div>
            </div>
            <p className="text-sm text-muted-foreground mb-1">Published</p>
            <p className="text-3xl font-bold">{publishedPhotos}</p>
            <p className="text-xs text-muted-foreground mt-1">{publishedPercent}% of total</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="h-12 w-12 rounded-md bg-orange-600/10 flex items-center justify-center">
                <Images className="h-6 w-6 text-orange-600" />
              </div>
            </div>
            <p className="text-sm text-muted-foreground mb-1">Pending</p>
            <p className="text-3xl font-bold">{pendingPhotos}</p>
            <p className="text-xs text-muted-foreground mt-1">Needs review</p>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 md:gap-6">
          <Card className="p-4 md:p-6">
            <h3 className="font-semibold mb-4 text-sm md:text-base">Quick Actions</h3>
            <div className="space-y-3">
              <Link href="/admin/upload">
                <Button className="w-full justify-start" data-testid="button-quick-upload">
                  <Upload className="mr-2 h-4 w-4" />
                  Upload New Photos
                </Button>
              </Link>
              <Link href="/admin/images">
                <Button variant="outline" className="w-full justify-start" data-testid="button-quick-manage">
                  <Images className="mr-2 h-4 w-4" />
                  Manage Images ({totalPhotos})
                </Button>
              </Link>
              <Link href="/admin/categories">
                <Button variant="outline" className="w-full justify-start" data-testid="button-quick-categories">
                  <FolderOpen className="mr-2 h-4 w-4" />
                  Organize Categories ({categoriesCount})
                </Button>
              </Link>
            </div>
          </Card>

          <Card className="p-4 md:p-6">
            <h3 className="font-semibold mb-4 text-sm md:text-base">Summary</h3>
            <div className="space-y-3 text-xs md:text-sm">
              <div className="flex items-start gap-3">
                <div className="h-2 w-2 rounded-full bg-primary mt-1.5" />
                <div className="flex-1">
                  <p className="font-medium">{totalPhotos} photos in library</p>
                  <p className="text-xs text-muted-foreground">All uploaded photos</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="h-2 w-2 rounded-full bg-green-600 mt-1.5" />
                <div className="flex-1">
                  <p className="font-medium">{publishedPhotos} published</p>
                  <p className="text-xs text-muted-foreground">Ready for public view</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="h-2 w-2 rounded-full bg-orange-600 mt-1.5" />
                <div className="flex-1">
                  <p className="font-medium">{pendingPhotos} pending</p>
                  <p className="text-xs text-muted-foreground">Awaiting publication</p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
