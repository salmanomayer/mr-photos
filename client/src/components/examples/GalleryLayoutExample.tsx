import { GalleryLayout } from "../GalleryLayout";
import { Card } from "@/components/ui/card";

export default function GalleryLayoutExample() {
  return (
    <GalleryLayout>
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-6">Gallery Content</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6">
            <h3 className="font-semibold mb-2">Featured Collections</h3>
            <p className="text-sm text-muted-foreground">
              Browse curated photo collections
            </p>
          </Card>
          <Card className="p-6">
            <h3 className="font-semibold mb-2">Recent Uploads</h3>
            <p className="text-sm text-muted-foreground">
              Latest photos added to the gallery
            </p>
          </Card>
          <Card className="p-6">
            <h3 className="font-semibold mb-2">Popular Tags</h3>
            <p className="text-sm text-muted-foreground">
              Most used photo categories
            </p>
          </Card>
        </div>
      </div>
    </GalleryLayout>
  );
}
