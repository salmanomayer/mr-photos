import { useState } from "react";
import { AdminLayout } from "@/components/AdminLayout";
import { UploadZone } from "@/components/UploadZone";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Check, X, ChevronLeft } from "lucide-react";
import { queryClient } from "@/lib/queryClient";
import { useQuery } from "@tanstack/react-query";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface AnalyzedImage {
  tempFile: string;
  originalName: string;
  mimeType: string;
  fileSize: number;
  analysis: {
    labels: { label: string; confidence: number }[];
    description: string;
    suggestedCategory: string;
    suggestedCategoryMatches?: { name: string; score: number }[];
    extractedText: string;
    colors: string[];
    objects: string[];
  };
  exifData?: Record<string, any>;
  dateTaken?: string;
  camera?: string;
  location?: string;
  categoryId?: number;
  suggestedCategory: string;
  suggestedCategoryIds?: number[];
  assignedCategories: number[];
}

export default function AdminUpload() {
  const { toast } = useToast();
  const [analyzedImages, setAnalyzedImages] = useState<AnalyzedImage[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editedTitles, setEditedTitles] = useState<Record<number, string>>({});

  type Category = { id: number; name: string };
  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
    queryFn: async () => {
      const res = await fetch("/api/categories");
      return res.json();
    },
  });

  const handleImageAnalyzed = async (file: File) => {
    const formData = new FormData();
    formData.append("image", file);

    try {
      const response = await fetch("/api/images/analyze", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Analysis failed");

      const analyzed = await response.json();
      const assignedCategories = analyzed.suggestedCategoryIds || [];
      setAnalyzedImages((prev) => [...prev, { ...analyzed, assignedCategories }]);
      toast({ 
        title: "Image Analyzed", 
        description: `${analyzed.originalName} analyzed successfully${assignedCategories.length > 0 ? ` - ${assignedCategories.length} category(ies) auto-detected` : ""}` 
      });
    } catch (error) {
      toast({ title: "Error", description: "Failed to analyze image", variant: "destructive" });
    }
  };

  const handleCategoryChange = (index: number, categoryId: string) => {
    setAnalyzedImages((prev) => {
      const updated = [...prev];
      updated[index].categoryId = parseInt(categoryId);
      return updated;
    });
  };

  const addAssignedCategory = (index: number, categoryId: number) => {
    setAnalyzedImages((prev) => {
      const updated = [...prev];
      if (!updated[index].assignedCategories.includes(categoryId)) {
        updated[index].assignedCategories = [...updated[index].assignedCategories, categoryId];
      }
      return updated;
    });
  };

  const removeAssignedCategory = (index: number, categoryId: number) => {
    setAnalyzedImages((prev) => {
      const updated = [...prev];
      updated[index].assignedCategories = updated[index].assignedCategories.filter((id) => id !== categoryId);
      return updated;
    });
  };

  const handleTitleChange = (index: number, title: string) => {
    setEditedTitles({ ...editedTitles, [index]: title });
  };

  const removeImage = (index: number) => {
    setAnalyzedImages((prev) => prev.filter((_, i) => i !== index));
    if (selectedIndex === index) setSelectedIndex(null);
  };

  const handleSubmit = async () => {
    if (analyzedImages.length === 0) {
      toast({ title: "Error", description: "Please upload at least one image", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    let successCount = 0;

    try {
      for (let i = 0; i < analyzedImages.length; i++) {
        const image = analyzedImages[i];
        const primaryCategoryId = image.assignedCategories[0] || image.categoryId;
        
        const response = await fetch("/api/images", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            tempFile: image.tempFile,
            originalName: image.originalName,
            mimeType: image.mimeType,
            fileSize: image.fileSize,
            title: editedTitles[i] || image.originalName,
            categoryId: primaryCategoryId,
            categoryIds: image.assignedCategories,
            aiLabels: image.analysis.labels,
            aiDescription: image.analysis.description,
            extractedText: image.analysis.extractedText,
            exifData: image.exifData || {},
            dateTaken: image.dateTaken,
            camera: image.camera,
            location: image.location,
            isPublished: false,
          }),
        });

        if (response.ok) successCount++;
      }

      toast({ title: "Success", description: `${successCount}/${analyzedImages.length} images saved` });
      setAnalyzedImages([]);
      setSelectedIndex(null);
      setEditedTitles({});
      queryClient.invalidateQueries({ queryKey: ["/api/images"] });
    } catch (error) {
      toast({ title: "Error", description: "Failed to save images", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSingleImageSave = async (index: number) => {
    const image = analyzedImages[index];
    
    if (!image.assignedCategories || image.assignedCategories.length === 0) {
      toast({ title: "Warning", description: "Please select at least one category", variant: "default" });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/images", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tempFile: image.tempFile,
          originalName: image.originalName,
          mimeType: image.mimeType,
          fileSize: image.fileSize,
          title: editedTitles[index] || image.originalName,
          categoryId: image.assignedCategories[0],
          categoryIds: image.assignedCategories,
          aiLabels: image.analysis.labels,
          aiDescription: image.analysis.description,
          extractedText: image.analysis.extractedText,
          exifData: image.exifData || {},
          dateTaken: image.dateTaken,
          camera: image.camera,
          location: image.location,
          isPublished: false,
        }),
      });

      if (response.ok) {
        toast({ title: "Success", description: "Image saved successfully" });
        removeImage(index);
        setSelectedIndex(null);
        queryClient.invalidateQueries({ queryKey: ["/api/images"] });
      } else {
        toast({ title: "Error", description: "Failed to save image", variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to save image", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedImage = selectedIndex !== null ? analyzedImages[selectedIndex] : null;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold mb-2">Upload & Analyze</h1>
            <p className="text-muted-foreground">Upload photos to auto-classify with AI and categorize</p>
          </div>
          {analyzedImages.length > 0 && (
            <Button onClick={handleSubmit} disabled={isSubmitting || analyzedImages.length === 0} size="lg" data-testid="button-save-all">
              {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving...</> : <><Check className="mr-2 h-4 w-4" />Save All ({analyzedImages.length})</>}
            </Button>
          )}
        </div>

        <UploadZone onImageAnalyzed={handleImageAnalyzed} />

        {analyzedImages.length > 0 && (
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Analyzed Images ({analyzedImages.length})</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {analyzedImages.map((image, index) => (
                <Card key={index} className="overflow-hidden hover-elevate cursor-pointer group" onClick={() => setSelectedIndex(index)} data-testid={`card-image-${index}`}>
                  <div className="aspect-square relative bg-muted overflow-hidden">
                    <img 
                      src={`/uploads/${image.tempFile}`} 
                      alt={image.originalName}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.png"; }}
                    />
                    <button 
                      onClick={(e) => { e.stopPropagation(); removeImage(index); }}
                      className="absolute top-2 right-2 bg-destructive/90 hover:bg-destructive text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      data-testid={`button-remove-image-${index}`}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="p-3 space-y-2">
                    <p className="text-xs font-medium truncate">{image.originalName.split('.')[0]}</p>
                    {image.assignedCategories.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {image.assignedCategories.slice(0, 2).map((catId) => {
                          const cat = categories?.find((c: any) => c.id === catId);
                          return cat ? (
                            <Badge key={catId} className="text-xs px-2 py-0.5 bg-cyan-500 hover:bg-cyan-600 text-white">
                              {cat.name}
                            </Badge>
                          ) : null;
                        })}
                        {image.assignedCategories.length > 2 && (
                          <Badge className="text-xs px-2 py-0.5 bg-muted text-muted-foreground">
                            +{image.assignedCategories.length - 2}
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>

      <Dialog open={selectedIndex !== null} onOpenChange={(open) => !open && setSelectedIndex(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedImage && (
            <div className="space-y-6">
              <DialogHeader>
                <DialogTitle>{editedTitles[selectedIndex!] || selectedImage.originalName}</DialogTitle>
              </DialogHeader>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <div className="mb-4 bg-muted h-80 rounded-lg flex items-center justify-center border overflow-hidden">
                    <img src={`/uploads/${selectedImage.tempFile}`} alt="preview" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.png"; }} />
                  </div>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <p><strong>File:</strong> {selectedImage.originalName}</p>
                    <p><strong>Size:</strong> {(selectedImage.fileSize / 1024 / 1024).toFixed(2)} MB</p>
                    {selectedImage.dateTaken && <p><strong>Date:</strong> {selectedImage.dateTaken}</p>}
                    {selectedImage.camera && <p><strong>Camera:</strong> {selectedImage.camera}</p>}
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Title</label>
                    <Input value={editedTitles[selectedIndex!] || selectedImage.originalName} onChange={(e) => handleTitleChange(selectedIndex!, e.target.value)} data-testid="input-image-title" />
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">Assign Categories</label>
                    <div className="space-y-3">
                      {selectedImage.analysis.suggestedCategoryMatches && selectedImage.analysis.suggestedCategoryMatches.length > 0 && (
                        <div className="space-y-2 pb-3 border-b">
                          <p className="text-xs font-medium text-primary">Auto-Detected:</p>
                          <div className="grid grid-cols-3 gap-2">
                            {selectedImage.analysis.suggestedCategoryMatches.map((match: any) => {
                              const cat = categories?.find((c: any) => c.name.toLowerCase() === match.name.toLowerCase());
                              if (!cat) return null;
                              return (
                                <button
                                  key={cat.id}
                                  onClick={() => {
                                    if (!selectedImage.assignedCategories.includes(cat.id)) {
                                      addAssignedCategory(selectedIndex!, cat.id);
                                    }
                                  }}
                                  className={`p-2 rounded text-xs font-medium transition-colors ${
                                    selectedImage.assignedCategories.includes(cat.id)
                                      ? "bg-cyan-500 text-white"
                                      : "border border-cyan-300 text-cyan-300 hover:bg-cyan-500/10"
                                  }`}
                                  data-testid={`button-category-auto-${cat.id}`}
                                >
                                  {cat.name}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <p className="text-xs font-medium text-muted-foreground">All Categories:</p>
                      <div className="grid grid-cols-3 gap-2 max-h-64 overflow-y-auto">
                        {categories?.map((cat: any) => (
                          <button
                            key={cat.id}
                            onClick={() => addAssignedCategory(selectedIndex!, cat.id)}
                            className={`p-2 rounded text-xs font-medium transition-colors ${
                              selectedImage.assignedCategories.includes(cat.id)
                                ? "bg-cyan-500 text-white"
                                : "border border-muted hover:border-cyan-500 hover:text-cyan-500"
                            }`}
                            data-testid={`button-category-${cat.id}`}
                          >
                            {cat.name}
                          </button>
                        ))}
                      </div>

                      {selectedImage.assignedCategories.length > 0 && (
                        <div className="space-y-2 pt-2 border-t">
                          <p className="text-xs font-medium">Selected ({selectedImage.assignedCategories.length}):</p>
                          <div className="flex flex-wrap gap-2">
                            {selectedImage.assignedCategories.map((catId) => {
                              const cat = categories?.find((c: any) => c.id === catId);
                              return (
                                <Badge key={catId} className="bg-cyan-500 hover:bg-cyan-600 text-white flex items-center gap-1">
                                  {cat?.name}
                                  <button
                                    onClick={() => removeAssignedCategory(selectedIndex!, catId)}
                                    className="hover:opacity-70"
                                    data-testid={`button-remove-category-${catId}`}
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                </Badge>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">AI Description</label>
                    <Textarea value={selectedImage.analysis.description} readOnly className="text-xs resize-none h-20" />
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">AI Labels</label>
                    <div className="flex flex-wrap gap-2">
                      {selectedImage.analysis.labels.slice(0, 5).map((label, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs">{label.label}</Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t pt-4 flex gap-2">
                <Button
                  onClick={() => handleSingleImageSave(selectedIndex!)}
                  disabled={isSubmitting}
                  size="lg"
                  className="flex-1 bg-[hsl(var(--sweet-green))] hover:bg-[hsl(var(--sweet-green)/0.9)] text-white font-semibold"
                  data-testid="button-modal-save-single"
                >
                  {isSubmitting ? (
                    <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Saving...</>
                  ) : (
                    <><Check className="h-4 w-4 mr-2" />Save ({selectedImage.assignedCategories.length} categories)</>
                  )}
                </Button>
                <Button
                  onClick={() => setSelectedIndex(null)}
                  variant="outline"
                  className="flex-1"
                  data-testid="button-modal-close"
                >
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
