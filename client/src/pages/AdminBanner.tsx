import { useState } from "react";
import { AdminLayout } from "@/components/AdminLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Plus, Edit2, Upload } from "lucide-react";

interface Banner {
  id: number;
  title: string;
  subtitle?: string;
  imageFilename: string;
  description?: string;
  isActive: boolean;
  createdAt?: string;
}

export default function AdminBanner() {
  const { toast } = useToast();
  const [selectedBanner, setSelectedBanner] = useState<Banner | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isAddMode, setIsAddMode] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editSubtitle, setEditSubtitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editIsActive, setEditIsActive] = useState(true);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadSubtitle, setUploadSubtitle] = useState("");
  const [uploadDescription, setUploadDescription] = useState("");

  const { data: banners = [], isLoading } = useQuery({
    queryKey: ["/api/banners"],
    queryFn: async () => {
      const res = await fetch("/api/banners");
      return res.json();
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!uploadFile) throw new Error("No file selected");
      const formData = new FormData();
      formData.append("image", uploadFile);
      formData.append("title", uploadTitle);
      formData.append("subtitle", uploadSubtitle);
      formData.append("description", uploadDescription);
      return apiRequest("POST", "/api/banners", formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/banners"] });
      setIsAddMode(false);
      setUploadFile(null);
      setUploadTitle("");
      setUploadSubtitle("");
      setUploadDescription("");
      toast({ title: "Success", description: "Banner created" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create banner", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("PUT", `/api/banners/${id}`, {
        title: editTitle,
        subtitle: editSubtitle,
        description: editDescription,
        isActive: editIsActive,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/banners"] });
      setSelectedBanner(null);
      setIsEditMode(false);
      toast({ title: "Success", description: "Banner updated" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update banner", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("DELETE", `/api/banners/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/banners"] });
      setSelectedBanner(null);
      toast({ title: "Success", description: "Banner deleted" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete banner", variant: "destructive" });
    },
  });

  if (isLoading) return <AdminLayout><div className="p-8">Loading banners...</div></AdminLayout>;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Manage Banners</h1>
            <p className="text-muted-foreground">
              Create and manage website banners ({banners.length} total)
            </p>
          </div>
          <Button
            onClick={() => {
              setIsAddMode(true);
              setUploadFile(null);
              setUploadTitle("");
              setUploadSubtitle("");
              setUploadDescription("");
            }}
            className="bg-[hsl(var(--sweet-green))] hover:bg-[hsl(var(--sweet-green)/0.9)] text-white"
            data-testid="button-add-banner"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Banner
          </Button>
        </div>

        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted">
                <tr>
                  <th className="p-4 text-left w-16">Image</th>
                  <th className="p-4 text-left flex-1">Title</th>
                  <th className="p-4 text-left w-32">Subtitle</th>
                  <th className="p-4 text-left w-24">Status</th>
                  <th className="p-4 text-right w-24">Actions</th>
                </tr>
              </thead>
              <tbody>
                {banners.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-muted-foreground">
                      No banners yet. Create your first banner!
                    </td>
                  </tr>
                ) : (
                  banners.map((banner: Banner) => (
                    <tr key={banner.id} className="border-b hover:bg-muted/50">
                      <td className="p-4 w-16">
                        <img
                          src={`/uploads/${banner.imageFilename}`}
                          alt={banner.title}
                          className="w-16 h-12 object-cover rounded"
                          data-testid={`img-banner-${banner.id}`}
                        />
                      </td>
                      <td className="p-4 flex-1">
                        <div className="font-semibold">{banner.title}</div>
                        {banner.description && (
                          <div className="text-xs text-muted-foreground line-clamp-1">{banner.description}</div>
                        )}
                      </td>
                      <td className="p-4 w-32 text-sm text-muted-foreground">
                        {banner.subtitle || "-"}
                      </td>
                      <td className="p-4 w-24">
                        <Badge variant={banner.isActive ? "default" : "outline"} data-testid={`badge-status-${banner.id}`}>
                          {banner.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </td>
                      <td className="p-4 text-right w-24">
                        <div className="flex gap-1 justify-end">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setSelectedBanner(banner);
                              setIsEditMode(true);
                              setEditTitle(banner.title);
                              setEditSubtitle(banner.subtitle || "");
                              setEditDescription(banner.description || "");
                              setEditIsActive(banner.isActive);
                            }}
                            data-testid={`button-edit-${banner.id}`}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              if (confirm("Delete this banner?")) {
                                deleteMutation.mutate(banner.id);
                              }
                            }}
                            data-testid={`button-delete-${banner.id}`}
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

      {/* Add Banner Dialog */}
      <Dialog open={isAddMode} onOpenChange={(open) => {
        if (!open) {
          setIsAddMode(false);
          setUploadFile(null);
        }
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Banner</DialogTitle>
            <DialogClose />
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Banner Image *</label>
              <div className="border-2 border-dashed rounded-lg p-4 text-center cursor-pointer hover:bg-muted/50"
                onClick={() => document.getElementById("banner-file-input")?.click()}
                data-testid="banner-upload-zone"
              >
                {uploadFile ? (
                  <div>
                    <Upload className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-sm font-semibold">{uploadFile.name}</p>
                  </div>
                ) : (
                  <div>
                    <Upload className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-sm">Click to upload image</p>
                  </div>
                )}
              </div>
              <input
                id="banner-file-input"
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                data-testid="input-banner-file"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Title *</label>
              <Input
                value={uploadTitle}
                onChange={(e) => setUploadTitle(e.target.value)}
                placeholder="Banner title"
                data-testid="input-banner-title"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Subtitle</label>
              <Input
                value={uploadSubtitle}
                onChange={(e) => setUploadSubtitle(e.target.value)}
                placeholder="Banner subtitle"
                data-testid="input-banner-subtitle"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Description</label>
              <Textarea
                value={uploadDescription}
                onChange={(e) => setUploadDescription(e.target.value)}
                placeholder="Banner description"
                className="resize-none"
                data-testid="input-banner-description"
              />
            </div>
            <Button
              onClick={() => uploadMutation.mutate()}
              disabled={uploadMutation.isPending || !uploadFile || !uploadTitle}
              className="w-full bg-[hsl(var(--sweet-green))] hover:bg-[hsl(var(--sweet-green)/0.9)] text-white"
              data-testid="button-save-banner"
            >
              Create Banner
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Banner Dialog */}
      <Dialog open={!!selectedBanner && isEditMode} onOpenChange={(open) => {
        if (!open) {
          setSelectedBanner(null);
          setIsEditMode(false);
        }
      }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Banner</DialogTitle>
            <DialogClose />
          </DialogHeader>
          {selectedBanner && (
            <div className="space-y-4">
              <div>
                <img
                  src={`/uploads/${selectedBanner.imageFilename}`}
                  alt={selectedBanner.title}
                  className="w-full h-48 object-cover rounded-lg"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Title</label>
                <Input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  placeholder="Banner title"
                  data-testid="input-edit-banner-title"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Subtitle</label>
                <Input
                  value={editSubtitle}
                  onChange={(e) => setEditSubtitle(e.target.value)}
                  placeholder="Banner subtitle"
                  data-testid="input-edit-banner-subtitle"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Description</label>
                <Textarea
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  placeholder="Banner description"
                  className="resize-none"
                  data-testid="input-edit-banner-description"
                />
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="banner-active"
                  checked={editIsActive}
                  onCheckedChange={(checked) => setEditIsActive(checked as boolean)}
                  data-testid="checkbox-banner-active"
                />
                <label htmlFor="banner-active" className="text-sm font-medium cursor-pointer">
                  Active
                </label>
              </div>
              <Button
                onClick={() => updateMutation.mutate(selectedBanner.id)}
                disabled={updateMutation.isPending}
                className="w-full bg-[hsl(var(--sweet-green))] hover:bg-[hsl(var(--sweet-green)/0.9)] text-white"
                data-testid="button-update-banner"
              >
                Update Banner
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
