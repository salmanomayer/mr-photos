import { useState } from "react";
import { AdminLayout } from "@/components/AdminLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Eye, CheckCircle, Loader2 } from "lucide-react";

type ImageListItem = {
  id: number;
  filename: string;
  title: string | null;
  isPublished: boolean;
  categoryId?: number;
  dateTaken?: string | null;
  camera?: string | null;
  location?: string | null;
  aiLabels?: { label: string; confidence: number }[];
};

type CategoryItem = { id: number; name: string };

export default function AdminImagesNew() {
  const { toast } = useToast();
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [selectedImage, setSelectedImage] = useState<any | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");

  const { data: images = [], isLoading } = useQuery<ImageListItem[]>({
    queryKey: ["/api/images"],
    queryFn: async () => {
      const res = await fetch("/api/images");
      return res.json();
    },
  });

  const { data: categories = [] } = useQuery<CategoryItem[]>({
    queryKey: ["/api/categories"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("DELETE", `/api/images/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/images"] });
      setSelectedImage(null);
      toast({ title: "Success", description: "Image deleted" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete image", variant: "destructive" });
    },
  });

  const publishMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("PUT", `/api/images/${id}`, { isPublished: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/images"] });
      toast({ title: "Success", description: "Image published" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to publish image", variant: "destructive" });
    },
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: number[]) => {
      for (const id of ids) {
        await apiRequest("DELETE", `/api/images/${id}`, {});
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/images"] });
      setSelectedIds(new Set());
      toast({ title: "Success", description: "Images deleted" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete images", variant: "destructive" });
    },
  });

  const toggleSelection = (id: number) => {
    setSelectedIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredImages.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredImages.map((img: any) => img.id)));
    }
  };

  const filteredImages = images.filter((img: any) => {
    const matchesSearch = img.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          img.originalName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === "all" ||
                          (filterStatus === "published" && img.isPublished) ||
                          (filterStatus === "draft" && !img.isPublished);
    const matchesCategory = filterCategory === "all" || img.categoryId?.toString() === filterCategory;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  if (isLoading) return <AdminLayout><div className="p-8">Loading images...</div></AdminLayout>;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Manage Images</h1>
          <p className="text-muted-foreground">
            Review, categorize, and publish your photos ({images.length} total)
          </p>
        </div>

        <Card className="p-4">
          <div className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Search by title or filename..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                data-testid="input-search-images"
              />
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((cat: any) => (
                    <SelectItem key={cat.id} value={cat.id.toString()}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedIds.size > 0 && (
              <div className="flex items-center justify-between bg-muted p-3 rounded-md">
                <span className="text-sm font-medium">{selectedIds.size} selected</span>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => bulkDeleteMutation.mutate(Array.from(selectedIds))}
                  disabled={bulkDeleteMutation.isPending}
                >
                  Delete Selected
                </Button>
              </div>
            )}
          </div>
        </Card>

        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted">
                <tr>
                  <th className="p-4 text-left w-10">
                    <Checkbox
                      checked={selectedIds.size === filteredImages.length && filteredImages.length > 0}
                      onCheckedChange={toggleSelectAll}
                      data-testid="checkbox-select-all"
                    />
                  </th>
                  <th className="p-4 text-left">Image</th>
                  <th className="p-4 text-left">Title</th>
                  <th className="p-4 text-left">Category</th>
                  <th className="p-4 text-left">Date</th>
                  <th className="p-4 text-left">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredImages.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-muted-foreground">
                      No images found
                    </td>
                  </tr>
                ) : (
                  filteredImages.map((img: any) => (
                    <tr key={img.id} className="border-b hover:bg-muted/50">
                      <td className="p-4">
                        <Checkbox
                          checked={selectedIds.has(img.id)}
                          onCheckedChange={() => toggleSelection(img.id)}
                          data-testid={`checkbox-image-${img.id}`}
                        />
                      </td>
                      <td className="p-4">
                        <img
                          src={`/uploads/${img.filename}`}
                          alt={img.title}
                          className="h-12 w-12 object-cover rounded"
                        />
                      </td>
                      <td className="p-4 font-medium">{img.title}</td>
                      <td className="p-4">
                        {img.categoryId ? (
                          <Badge variant="secondary">
                            {categories.find((c: any) => c.id === img.categoryId)?.name || "Unknown"}
                          </Badge>
                        ) : (
                          <Badge variant="outline">Uncategorized</Badge>
                        )}
                      </td>
                      <td className="p-4 text-muted-foreground">{img.dateTaken || "N/A"}</td>
                      <td className="p-4">
                        {img.isPublished ? (
                          <Badge className="bg-green-600">Published</Badge>
                        ) : (
                          <Badge variant="secondary">Draft</Badge>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => setSelectedImage(img)}
                            data-testid={`button-view-${img.id}`}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {!img.isPublished && (
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => publishMutation.mutate(img.id)}
                              disabled={publishMutation.isPending}
                              data-testid={`button-publish-${img.id}`}
                            >
                              <CheckCircle className="h-4 w-4 text-green-600" />
                            </Button>
                          )}
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => deleteMutation.mutate(img.id)}
                            disabled={deleteMutation.isPending}
                            data-testid={`button-delete-${img.id}`}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <Dialog open={!!selectedImage} onOpenChange={() => setSelectedImage(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedImage?.title}</DialogTitle>
            <DialogClose />
          </DialogHeader>
          {selectedImage && (
            <div className="space-y-4">
              <img
                src={`/uploads/${selectedImage.filename}`}
                alt={selectedImage.title}
                className="w-full rounded-lg"
              />
              <div className="space-y-2 text-sm">
                <div><strong>Title:</strong> {selectedImage.title}</div>
                <div><strong>Status:</strong> {selectedImage.isPublished ? "Published" : "Draft"}</div>
                {selectedImage.dateTaken && <div><strong>Date:</strong> {selectedImage.dateTaken}</div>}
                {selectedImage.camera && <div><strong>Camera:</strong> {selectedImage.camera}</div>}
                {selectedImage.location && <div><strong>Location:</strong> {selectedImage.location}</div>}
                {selectedImage.aiLabels && selectedImage.aiLabels.length > 0 && (
                  <div className="pt-2">
                    <strong>AI Labels:</strong>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {selectedImage.aiLabels.map((label: any, idx: number) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                          {label.label} {Math.round(label.confidence * 100)}%
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                {!selectedImage.isPublished && (
                  <Button
                    onClick={() => {
                      publishMutation.mutate(selectedImage.id);
                      setSelectedImage(null);
                    }}
                    className="flex-1"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Publish
                  </Button>
                )}
                <Button
                  variant="destructive"
                  onClick={() => {
                    deleteMutation.mutate(selectedImage.id);
                    setSelectedImage(null);
                  }}
                  className="flex-1"
                >
                  Delete
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
