import { useState, useMemo } from "react";
import { GalleryLayout } from "@/components/GalleryLayout";
import { ImageDetailModal } from "@/components/ImageDetailModal";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import type { Image as ImageType, Category } from "@shared/schema";

interface GalleryImage extends ImageType {}

export default function GalleryHome() {
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);

  const { data: images = [] as GalleryImage[], isLoading: imagesLoading } = useQuery<GalleryImage[]>({
    queryKey: ["/api/gallery/images"],
    queryFn: async () => {
      const res = await fetch("/api/gallery/images");
      return res.json();
    },
  });

  const { data: categories = [] as Category[] } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
    queryFn: async () => {
      const res = await fetch("/api/categories");
      return res.json();
    },
  });

  const categoriesWithImageCount = useMemo(() => {
    return categories
      .map((category: Category) => ({
        ...category,
        count: images.filter((img: GalleryImage) =>
          img.categoryIds?.includes(category.id)
        ).length,
      }))
      .filter((cat) => cat.count > 0);
  }, [categories, images]);

  const filteredImages = useMemo(() => {
    if (!selectedCategoryId) return images;
    return images.filter((img: GalleryImage) => img.categoryIds?.includes(selectedCategoryId));
  }, [images, selectedCategoryId]);

  const handleImageClick = (index: number) => {
    setSelectedImageIndex(index);
  };

  const handlePrevious = () => {
    if (selectedImageIndex !== null && selectedImageIndex > 0) {
      setSelectedImageIndex(selectedImageIndex - 1);
    }
  };

  const handleNext = () => {
    if (
      selectedImageIndex !== null &&
      selectedImageIndex < filteredImages.length - 1
    ) {
      setSelectedImageIndex(selectedImageIndex + 1);
    }
  };

  return (
    <GalleryLayout>
      <div className="container mx-auto px-3 md:px-4 py-4 md:py-8">
        {categoriesWithImageCount.length > 0 && (
          <div className="mb-6 md:mb-8">
            <h2 className="text-xl md:text-2xl font-bold mb-3 md:mb-4">Filter by Category</h2>
            <div className="flex flex-wrap gap-2">
              <Badge
                variant={selectedCategoryId === null ? "default" : "outline"}
                className="cursor-pointer px-4 py-2"
                onClick={() => setSelectedCategoryId(null)}
                data-testid="category-filter-all"
              >
                All Images ({images.length})
              </Badge>
              {categoriesWithImageCount.map((category) => (
                <Badge
                  key={category.id}
                  variant={selectedCategoryId === category.id ? "default" : "outline"}
                  className="cursor-pointer px-4 py-2"
                  onClick={() => setSelectedCategoryId(category.id)}
                  data-testid={`category-filter-${category.id}`}
                >
                  {category.name} ({category.count})
                </Badge>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="container mx-auto px-3 md:px-4 py-6 md:py-12">
        {imagesLoading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : filteredImages.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <p className="text-base md:text-lg">No images found</p>
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-3 sm:gap-4 space-y-3 sm:space-y-4">
            {filteredImages.map((image: GalleryImage, index: number) => (
              <div
                key={image.id}
                className="break-inside-avoid rounded-lg overflow-hidden bg-muted hover-elevate cursor-pointer transition-all"
                onClick={() => handleImageClick(index)}
                data-testid={`gallery-image-${image.id}`}
              >
                <div className="relative overflow-hidden bg-muted aspect-auto">
                  <img
                    src={`/uploads/${image.filename}`}
                    alt={image.title ?? undefined}
                    className="w-full h-auto object-cover hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
                    <h3 className="text-white font-semibold text-sm line-clamp-2">{image.title}</h3>
                    {image.aiLabels && image.aiLabels.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {image.aiLabels.slice(0, 3).map((label: { label: string; confidence: number }) => (
                          <Badge key={label.label} variant="secondary" className="text-xs">
                            {label.label}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ImageDetailModal
        open={selectedImageIndex !== null}
        onClose={() => setSelectedImageIndex(null)}
        image={
          selectedImageIndex !== null && selectedImageIndex < filteredImages.length
            ? {
                id: String(filteredImages[selectedImageIndex].id),
                src: `/uploads/${filteredImages[selectedImageIndex].filename}`,
                title: filteredImages[selectedImageIndex].title ?? filteredImages[selectedImageIndex].originalName,
                description: filteredImages[selectedImageIndex].description ?? undefined,
                location: filteredImages[selectedImageIndex].location ?? undefined,
                date: filteredImages[selectedImageIndex].dateTaken ?? undefined,
                camera: filteredImages[selectedImageIndex].camera ?? undefined,
                aiLabels: filteredImages[selectedImageIndex].aiLabels?.map((l) => l.label) || [],
              }
            : undefined
        }
        onPrevious={selectedImageIndex !== null && selectedImageIndex > 0 ? handlePrevious : undefined}
        onNext={
          selectedImageIndex !== null &&
          selectedImageIndex < filteredImages.length - 1
            ? handleNext
            : undefined
        }
      />
    </GalleryLayout>
  );
}
