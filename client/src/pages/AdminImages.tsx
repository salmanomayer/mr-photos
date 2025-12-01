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
import { Trash2, Eye, CheckCircle, FolderOpen, XCircle } from "lucide-react";

export default function AdminImages() {
  const { toast } = useToast();
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [selectedImage, setSelectedImage] = useState<any | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editCategories, setEditCategories] = useState<Set<number>>(new Set());
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");
  const [selectedCategories, setSelectedCategories] = useState<Set<number>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const { data: images = [], isLoading } = useQuery({
    queryKey: ["/api/images"],
    queryFn: async () => {
      const res = await fetch("/api/images");
      return res.json();
    },
  });

  const { data: categories = [] } = useQuery<any[]>({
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

  const unpublishMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("PUT", `/api/images/${id}`, { isPublished: false });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/images"] });
      toast({ title: "Success", description: "Image unpublished" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to unpublish image", variant: "destructive" });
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

  const bulkPublishMutation = useMutation({
    mutationFn: async (ids: number[]) => {
      for (const id of ids) {
        await apiRequest("PUT", `/api/images/${id}`, { isPublished: true });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/images"] });
      setSelectedIds(new Set());
      toast({ title: "Success", description: "Images published" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to publish images", variant: "destructive" });
    },
  });

  const bulkCategoryMutation = useMutation({
    mutationFn: async ({ ids, categoryIds }: { ids: number[]; categoryIds: number[] }) => {
      for (const id of ids) {
        await apiRequest("PUT", `/api/images/${id}`, { categoryIds });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/images"] });
      setSelectedIds(new Set());
      setSelectedCategories(new Set());
      toast({ title: "Success", description: "Categories updated for selected images" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update categories", variant: "destructive" });
    },
  });

  const editImageMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("PUT", `/api/images/${id}`, {
        title: editTitle,
        description: editDescription,
        categoryIds: Array.from(editCategories),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/images"] });
      setSelectedImage(null);
      setIsEditMode(false);
      toast({ title: "Success", description: "Image updated" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update image", variant: "destructive" });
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
    if (selectedIds.size === paginatedImages.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(paginatedImages.map((img: any) => img.id)));
    }
  };

  const filteredImages = images.filter((img: any) => {
    const matchesSearch = img.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          img.originalName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === "all" ||
                          (filterStatus === "published" && img.isPublished) ||
                          (filterStatus === "draft" && !img.isPublished);
    const matchesCategory = filterCategory === "all" || (img.categoryIds && img.categoryIds.includes(parseInt(filterCategory)));
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const totalPages = Math.ceil(filteredImages.length / itemsPerPage);
  const paginatedImages = filteredImages.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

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
                className="w-1/2"
              />
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-48 text-foreground dark:text-foreground">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-background dark:bg-card border-border text-foreground dark:text-foreground">
                  <SelectItem value="all" className="text-foreground dark:text-foreground">All Status</SelectItem>
                  <SelectItem value="published" className="text-foreground dark:text-foreground">Published</SelectItem>
                  <SelectItem value="draft" className="text-foreground dark:text-foreground">Draft</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className="w-64 text-foreground dark:text-foreground">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-background dark:bg-card border-border text-foreground dark:text-foreground">
                  <SelectItem value="all" className="text-foreground dark:text-foreground">All Categories</SelectItem>
                  {categories.map((cat: any) => (
                    <SelectItem key={cat.id} value={cat.id.toString()} className="text-foreground dark:text-foreground">
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedIds.size > 0 && (
              <div className="flex flex-wrap items-center gap-3 bg-muted p-4 rounded-md">
                <span className="text-sm font-semibold">{selectedIds.size} selected</span>
                
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat: any) => (
                    <div key={cat.id} className="flex items-center gap-2">
                      <Checkbox
                        id={`cat-${cat.id}`}
                        checked={selectedCategories.has(cat.id)}
                        onCheckedChange={() => {
                          setSelectedCategories((prev) => {
                            const newSet = new Set(prev);
                            if (newSet.has(cat.id)) {
                              newSet.delete(cat.id);
                            } else {
                              newSet.add(cat.id);
                            }
                            return newSet;
                          });
                        }}
                        data-testid={`checkbox-bulk-cat-${cat.id}`}
                      />
                      <label htmlFor={`cat-${cat.id}`} className="text-sm cursor-pointer">
                        {cat.name}
                      </label>
                    </div>
                  ))}
                </div>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    if (selectedCategories.size > 0) {
                      bulkCategoryMutation.mutate({
                        ids: Array.from(selectedIds),
                        categoryIds: Array.from(selectedCategories),
                      });
                    } else {
                      toast({ title: "Error", description: "Please select at least one category", variant: "destructive" });
                    }
                  }}
                  disabled={bulkCategoryMutation.isPending}
                  data-testid="button-bulk-category"
                >
                  <FolderOpen className="h-4 w-4 mr-2" />
                  Add to Category
                </Button>

                <Button
                  size="sm"
                  className="bg-[hsl(var(--sweet-green))] hover:bg-[hsl(var(--sweet-green)/0.9)] text-white"
                  onClick={() => bulkPublishMutation.mutate(Array.from(selectedIds))}
                  disabled={bulkPublishMutation.isPending}
                  data-testid="button-bulk-publish"
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Publish
                </Button>

                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => bulkDeleteMutation.mutate(Array.from(selectedIds))}
                  disabled={bulkDeleteMutation.isPending}
                  data-testid="button-bulk-delete"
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
                      checked={selectedIds.size === paginatedImages.length && paginatedImages.length > 0}
                      onCheckedChange={toggleSelectAll}
                      data-testid="checkbox-select-all"
                    />
                  </th>
                  <th className="p-4 text-left w-16">Image</th>
                  <th className="p-4 text-left flex-1">Title</th>
                  <th className="p-4 text-left w-40">Category</th>
                  <th className="p-4 text-left w-24">Date</th>
                  <th className="p-4 text-left w-24">Status</th>
                  <th className="p-4 text-right w-20">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedImages.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-muted-foreground">
                      No images found
                    </td>
                  </tr>
                ) : (
                  paginatedImages.map((img: any) => (
                    <tr key={img.id} className="border-b hover:bg-muted/50">
                      <td className="p-4 w-10">
                        <Checkbox
                          checked={selectedIds.has(img.id)}
                          onCheckedChange={() => toggleSelection(img.id)}
                          data-testid={`checkbox-image-${img.id}`}
                        />
                      </td>
                      <td className="p-4 w-16">
                        <img
                          src={`/uploads/${img.filename}`}
                          alt={img.title}
                          className="h-12 w-12 object-cover rounded"
                        />
                      </td>
                      <td className="p-4 font-medium flex-1 truncate">{img.title}</td>
                      <td className="p-4 w-40">
                        <div className="flex flex-wrap gap-1">
                          {img.categoryIds && img.categoryIds.length > 0 ? (
                            img.categoryIds.map((catId: number) => {
                              const cat = categories.find((c: any) => c.id === catId);
                              return cat ? (
                                <Badge
                                  key={catId}
                                  style={{
                                    backgroundColor: cat.color || "#6366f1",
                                    color: "white"
                                  }}
                                  className="text-xs"
                                >
                                  {cat.name}
                                </Badge>
                              ) : null;
                            })
                          ) : (
                            <Badge variant="outline" className="text-xs">Uncategorized</Badge>
                          )}
                        </div>
                      </td>
                      <td className="p-4 text-muted-foreground w-24 text-sm">{img.dateTaken || "N/A"}</td>
                      <td className="p-4 w-24">
                        {img.isPublished ? (
                          <Badge className="bg-green-600">Published</Badge>
                        ) : (
                          <Badge variant="secondary">Draft</Badge>
                        )}
                      </td>
                      <td className="p-4 text-right w-20">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => setSelectedImage(img)}
                            data-testid={`button-view-${img.id}`}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {!img.isPublished ? (
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => publishMutation.mutate(img.id)}
                              disabled={publishMutation.isPending}
                              data-testid={`button-publish-${img.id}`}
                            >
                              <CheckCircle className="h-4 w-4" style={{ color: "hsl(var(--sweet-green))" }} />
                            </Button>
                          ) : (
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => unpublishMutation.mutate(img.id)}
                              disabled={unpublishMutation.isPending}
                              data-testid={`button-unpublish-${img.id}`}
                            >
                              <XCircle className="h-4 w-4" style={{ color: "hsl(var(--sweet-green))" }} />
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
          <div className="border-t p-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Per page:</span>
              <Select value={itemsPerPage.toString()} onValueChange={(val) => {
                setItemsPerPage(parseInt(val));
                setCurrentPage(1);
              }}>
                <SelectTrigger className="w-20 text-foreground dark:text-foreground">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-background dark:bg-card border-border text-foreground dark:text-foreground">
                  <SelectItem value="5" className="text-foreground dark:text-foreground">5</SelectItem>
                  <SelectItem value="10" className="text-foreground dark:text-foreground">10</SelectItem>
                  <SelectItem value="25" className="text-foreground dark:text-foreground">25</SelectItem>
                  <SelectItem value="50" className="text-foreground dark:text-foreground">50</SelectItem>
                </SelectContent>
              </Select>
              <span className="text-sm text-muted-foreground ml-4">
                Showing {paginatedImages.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0} - {Math.min(currentPage * itemsPerPage, filteredImages.length)} of {filteredImages.length}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                data-testid="button-prev-page"
              >
                Previous
              </Button>
              <div className="flex gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <Button
                    key={page}
                    variant={currentPage === page ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentPage(page)}
                    className="w-8 h-8 p-0"
                    data-testid={`button-page-${page}`}
                  >
                    {page}
                  </Button>
                ))}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                data-testid="button-next-page"
              >
                Next
              </Button>
            </div>
          </div>
        </Card>
      </div>

      <Dialog open={!!selectedImage} onOpenChange={(open) => {
        if (!open) {
          setSelectedImage(null);
          setIsEditMode(false);
        }
      }}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>{isEditMode ? "Edit Image" : selectedImage?.title}</DialogTitle>
            <DialogClose />
          </DialogHeader>
          {selectedImage && (
            <div className="flex-1 overflow-hidden flex flex-col md:flex-row gap-4">
              {/* Image Section */}
              <div className="w-full md:w-1/2 flex flex-col">
                <img
                  src={`/uploads/${selectedImage.filename}`}
                  alt={selectedImage.title}
                  className="w-full h-80 object-cover rounded-lg"
                />
              </div>

              {/* Details/Edit Section */}
              <div className="w-full md:w-1/2 overflow-y-auto flex flex-col">
                {!isEditMode ? (
                  <>
                    <div className="space-y-4 text-sm flex-1 pr-4">
                      {/* Basic Info */}
                      <div className="space-y-2">
                        <div><strong>Title:</strong> {selectedImage.title}</div>
                        <div><strong>Status:</strong> {selectedImage.isPublished ? "Published" : "Draft"}</div>
                        {selectedImage.description && <div><strong>Description:</strong> {selectedImage.description}</div>}
                      </div>

                      {/* Categories */}
                      <div className="border-t pt-3">
                        <strong className="block mb-2">Categories</strong>
                        {selectedImage.categoryIds && selectedImage.categoryIds.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {selectedImage.categoryIds.map((catId: number) => {
                              const cat = (categories as any[]).find((c: any) => c.id === catId);
                              return cat ? (
                                <Badge
                                  key={catId}
                                  style={{
                                    backgroundColor: cat.color || "#6366f1",
                                    color: "white"
                                  }}
                                >
                                  {cat.name}
                                </Badge>
                              ) : null;
                            })}
                          </div>
                        ) : (
                          <Badge variant="outline">Uncategorized</Badge>
                        )}
                      </div>

                      {/* File Information */}
                      <div className="border-t pt-3 space-y-2">
                        <strong className="block">File Information</strong>
                        <div><strong>Filename:</strong> {selectedImage.originalName}</div>
                        {selectedImage.fileSize && <div><strong>Size:</strong> {(selectedImage.fileSize / 1024 / 1024).toFixed(2)} MB</div>}
                        {selectedImage.mimeType && <div><strong>Type:</strong> {selectedImage.mimeType}</div>}
                        {selectedImage.width && selectedImage.height && <div><strong>Dimensions:</strong> {selectedImage.width}x{selectedImage.height} px</div>}
                      </div>

                      {/* Photo Metadata */}
                      <div className="border-t pt-3 space-y-2">
                        <strong className="block">Photo Metadata</strong>
                        {selectedImage.dateTaken && <div><strong>Date Taken:</strong> {selectedImage.dateTaken}</div>}
                        {selectedImage.camera && <div><strong>Camera:</strong> {selectedImage.camera}</div>}
                        {selectedImage.location && <div><strong>Location:</strong> {selectedImage.location}</div>}
                        {selectedImage.createdAt && <div><strong>Uploaded:</strong> {new Date(selectedImage.createdAt).toLocaleDateString()}</div>}
                      </div>

                      {/* AI Analysis */}
                      {selectedImage.aiLabels && selectedImage.aiLabels.length > 0 && (
                        <div className="border-t pt-3">
                          <strong className="block mb-2">AI Labels</strong>
                          <div className="flex flex-wrap gap-2">
                            {selectedImage.aiLabels.map((label: any, idx: number) => (
                              <Badge key={idx} variant="secondary" className="text-xs">
                                {label.label} {Math.round(label.confidence * 100)}%
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {selectedImage.aiDescription && (
                        <div className="border-t pt-3">
                          <strong className="block mb-2">AI Description</strong>
                          <p className="text-muted-foreground text-xs">{selectedImage.aiDescription}</p>
                        </div>
                      )}

                      {selectedImage.extractedText && (
                        <div className="border-t pt-3">
                          <strong className="block mb-2">Extracted Text</strong>
                          <p className="text-muted-foreground text-xs max-h-24 overflow-y-auto bg-muted p-2 rounded">{selectedImage.extractedText}</p>
                        </div>
                      )}

                      {selectedImage.exifData && Object.keys(selectedImage.exifData).length > 0 && (
                        <div className="border-t pt-3">
                          <strong className="block mb-2">EXIF Data</strong>
                          <div className="text-xs bg-muted p-2 rounded max-h-24 overflow-y-auto space-y-1">
                            {Object.entries(selectedImage.exifData).slice(0, 5).map(([key, value]: [string, any], idx: number) => (
                              <div key={idx} className="text-muted-foreground">
                                <strong>{key}:</strong> {typeof value === "object" ? JSON.stringify(value).substring(0, 30) : String(value).substring(0, 30)}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="border-t mt-4 pt-4 flex gap-2 flex-wrap">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setIsEditMode(true);
                          setEditTitle(selectedImage.title);
                          setEditDescription(selectedImage.description || "");
                          setEditCategories(new Set(selectedImage.categoryIds || []));
                        }}
                        className="flex-1"
                        data-testid="button-modal-edit"
                      >
                        Edit
                      </Button>
                      {!selectedImage.isPublished ? (
                        <Button
                          size="sm"
                          onClick={() => {
                            publishMutation.mutate(selectedImage.id);
                            setSelectedImage(null);
                          }}
                          className="flex-1 bg-[hsl(var(--sweet-green))] hover:bg-[hsl(var(--sweet-green)/0.9)] text-white"
                          data-testid="button-modal-publish"
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Publish
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => {
                            unpublishMutation.mutate(selectedImage.id);
                            setSelectedImage(null);
                          }}
                          variant="outline"
                          className="flex-1"
                          data-testid="button-modal-unpublish"
                        >
                          <XCircle className="h-4 w-4 mr-2" />
                          Unpublish
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => {
                          deleteMutation.mutate(selectedImage.id);
                          setSelectedImage(null);
                        }}
                        className="flex-1"
                        data-testid="button-modal-delete"
                      >
                        Delete
                      </Button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="space-y-4 flex-1 pr-4">
                      <div>
                        <label className="text-sm font-medium mb-2 block">Title</label>
                        <Input
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          placeholder="Image title"
                          data-testid="input-edit-title"
                        />
                      </div>

                      <div>
                        <label className="text-sm font-medium mb-2 block">Description</label>
                        <textarea
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                          placeholder="Image description"
                          className="w-full border border-input rounded-md p-2 text-sm"
                          rows={3}
                          data-testid="textarea-edit-description"
                        />
                      </div>

                      <div>
                        <label className="text-sm font-medium mb-2 block">Assign Categories</label>
                        <div className="space-y-2 max-h-48 overflow-y-auto border rounded-md p-3">
                          {(categories as any[]).length > 0 ? (
                            (categories as any[]).map((cat: any) => (
                              <div key={cat.id} className="flex items-center gap-2">
                                <Checkbox
                                  id={`edit-cat-${cat.id}`}
                                  checked={editCategories.has(cat.id)}
                                  onCheckedChange={() => {
                                    setEditCategories((prev) => {
                                      const newSet = new Set(prev);
                                      if (newSet.has(cat.id)) {
                                        newSet.delete(cat.id);
                                      } else {
                                        newSet.add(cat.id);
                                      }
                                      return newSet;
                                    });
                                  }}
                                  data-testid={`checkbox-edit-cat-${cat.id}`}
                                />
                                <label htmlFor={`edit-cat-${cat.id}`} className="text-sm cursor-pointer flex items-center gap-2">
                                  <div
                                    className="w-3 h-3 rounded"
                                    style={{ backgroundColor: cat.color || "#6366f1" }}
                                  />
                                  {cat.name}
                                </label>
                              </div>
                            ))
                          ) : (
                            <p className="text-sm text-muted-foreground">No categories available</p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="border-t mt-4 pt-4 flex gap-2">
                      <Button
                        onClick={() => {
                          if (editCategories.size === 0) {
                            toast({ title: "Warning", description: "Please select at least one category", variant: "default" });
                            return;
                          }
                          editImageMutation.mutate(selectedImage.id);
                        }}
                        disabled={editImageMutation.isPending}
                        size="lg"
                        className="flex-1 bg-[hsl(var(--sweet-green))] hover:bg-[hsl(var(--sweet-green)/0.9)] text-white font-semibold"
                        data-testid="button-modal-save-edit"
                      >
                        {editImageMutation.isPending ? "Saving..." : `Save (${editCategories.size} categories)`}
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setIsEditMode(false)}
                        className="flex-1"
                        data-testid="button-modal-cancel-edit"
                      >
                        Cancel
                      </Button>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
