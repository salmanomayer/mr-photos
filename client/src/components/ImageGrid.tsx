import { useState } from "react";
import { ImageGridItem } from "./ImageGridItem";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Trash2, FolderInput, CheckCircle } from "lucide-react";

interface Image {
  id: string;
  src: string;
  title: string;
  category?: string;
  aiLabels?: Array<{ label: string; confidence: number }>;
  location?: string;
  date?: string;
  approved?: boolean;
}

interface ImageGridProps {
  images: Image[];
  onImageClick?: (image: Image) => void;
}

export function ImageGrid({ images, onImageClick }: ImageGridProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const toggleSelection = (id: string, selected: boolean) => {
    setSelectedIds((prev) => {
      const newSet = new Set(prev);
      if (selected) {
        newSet.add(id);
      } else {
        newSet.delete(id);
      }
      return newSet;
    });
  };

  const handleBulkAction = (action: string) => {
    console.log(`Bulk action ${action} for:`, Array.from(selectedIds));
    setSelectedIds(new Set());
  };

  return (
    <div className="space-y-6">
      {selectedIds.size > 0 && (
        <Card className="sticky top-0 z-10 p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">
              {selectedIds.size} {selectedIds.size === 1 ? "item" : "items"}{" "}
              selected
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleBulkAction("categorize")}
                data-testid="button-bulk-categorize"
              >
                <FolderInput className="h-4 w-4 mr-2" />
                Categorize
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleBulkAction("approve")}
                data-testid="button-bulk-approve"
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Approve
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => handleBulkAction("delete")}
                data-testid="button-bulk-delete"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </Button>
            </div>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {images.map((image) => (
          <ImageGridItem
            key={image.id}
            {...image}
            selected={selectedIds.has(image.id)}
            onSelect={(selected) => toggleSelection(image.id, selected)}
            onClick={() => onImageClick?.(image)}
          />
        ))}
      </div>
    </div>
  );
}
