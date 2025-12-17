import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import {
  Plus,
  GripVertical,
  Edit2,
  Trash2,
  Check,
  X,
  FolderOpen,
  Loader2,
  Image as ImageIcon,
} from "lucide-react";

interface Category {
  id: number;
  name: string;
  description?: string;
  imageCount?: number;
  color?: string;
}

interface CategoryImage {
  id: number;
  filename: string;
  title: string;
  categoryIds: number[];
}

export function CategoryManager() {
  const { toast } = useToast();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [expandedCategoryId, setExpandedCategoryId] = useState<number | null>(null);

  const { data: categories = [], isLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
    queryFn: async () => {
      const res = await fetch("/api/categories");
      return res.json();
    },
  });

  const { data: allImages = [] } = useQuery<CategoryImage[]>({
    queryKey: ["/api/images"],
    queryFn: async () => {
      const res = await fetch("/api/images");
      return res.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: async (name: string) => {
      return apiRequest("POST", "/api/categories", { name, description: "" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
      setNewCategory("");
      toast({ title: "Success", description: "Category created" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create category", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, name }: { id: number; name: string }) => {
      return apiRequest("PUT", `/api/categories/${id}`, { name });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
      setEditingId(null);
      setEditName("");
      toast({ title: "Success", description: "Category updated" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update category", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("DELETE", `/api/categories/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
      toast({ title: "Success", description: "Category deleted" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete category", variant: "destructive" });
    },
  });

  const startEdit = (category: Category) => {
    setEditingId(category.id);
    setEditName(category.name);
  };

  const saveEdit = () => {
    if (editingId && editName.trim()) {
      updateMutation.mutate({ id: editingId, name: editName.trim() });
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditName("");
  };

  const addCategory = () => {
    if (newCategory.trim()) {
      createMutation.mutate(newCategory.trim());
    }
  };

  const getCategoryImages = (categoryId: number) => {
    return allImages.filter((img: CategoryImage) => img.categoryIds?.includes(categoryId));
  };

  if (isLoading) return <div className="p-4">Loading categories...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Categories ({categories.length})</h2>
      </div>

      <Card className="p-4">
        <div className="space-y-2">
          {categories.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4">No categories yet. Create one below!</p>
          ) : (
            categories.map((category: Category) => {
              const categoryImages = getCategoryImages(category.id);
              const isExpanded = expandedCategoryId === category.id;
              return (
                <div key={category.id} className="space-y-3 pb-3 border-b last:border-b-0">
                  <div
                    className="flex items-center gap-3 p-3 rounded-md hover-elevate group cursor-pointer"
                    onClick={() => setExpandedCategoryId(isExpanded ? null : category.id)}
                    data-testid={`category-item-${category.id}`}
                  >
                    <div className="cursor-grab opacity-0 group-hover:opacity-100 transition-opacity">
                      <GripVertical className="h-4 w-4 text-muted-foreground" />
                    </div>

                    <div className="w-3 h-3 rounded-full bg-cyan-500" aria-hidden="true" />

                    {editingId === category.id ? (
                      <Input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="flex-1 h-8"
                        autoFocus
                        data-testid={`input-edit-category-${category.id}`}
                        onClick={(e) => e.stopPropagation()}
                      />
                    ) : (
                      <div className="flex-1 flex items-center gap-2">
                        <span className="font-medium">{category.name}</span>
                        <Badge variant="secondary" className="text-xs">
                          {categoryImages.length}
                        </Badge>
                      </div>
                    )}

                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                      {editingId === category.id ? (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={saveEdit}
                            disabled={updateMutation.isPending}
                            data-testid={`button-save-category-${category.id}`}
                          >
                            {updateMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4 text-green-600" />}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={cancelEdit}
                            data-testid={`button-cancel-category-${category.id}`}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => startEdit(category)}
                            data-testid={`button-edit-category-${category.id}`}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => deleteMutation.mutate(category.id)}
                            disabled={deleteMutation.isPending}
                            data-testid={`button-delete-category-${category.id}`}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="ml-8 pl-4 border-l-2 border-muted-foreground/20">
                      {categoryImages.length === 0 ? (
                        <div className="flex items-center gap-2 py-4 text-muted-foreground text-sm">
                          <ImageIcon className="h-4 w-4" />
                          <span>No images in this category</span>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 py-3">
                          {categoryImages.map((image: CategoryImage) => (
                            <div
                              key={image.id}
                              className="relative group rounded-md overflow-hidden bg-muted aspect-square hover-elevate"
                              data-testid={`category-image-${image.id}`}
                            >
                              <img
                                src={`/uploads/${image.filename}`}
                                alt={image.title}
                                className="w-full h-full object-cover"
                              />
                              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <span className="text-white text-xs text-center px-2 line-clamp-2">{image.title}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </Card>

      <Card className="p-4">
        <div className="flex items-center gap-2">
          <FolderOpen className="h-5 w-5 text-muted-foreground" />
          <Input
            placeholder="New category name..."
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && addCategory()}
            disabled={createMutation.isPending}
            data-testid="input-new-category"
          />
          <Button onClick={addCategory} disabled={createMutation.isPending} data-testid="button-add-category">
            {createMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />}
            Add
          </Button>
        </div>
      </Card>
    </div>
  );
}
