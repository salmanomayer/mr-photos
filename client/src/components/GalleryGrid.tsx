import { GalleryImageCard } from "./GalleryImageCard";

interface GalleryImage {
  id: string;
  src: string;
  title: string;
  location?: string;
}

interface GalleryGridProps {
  images: GalleryImage[];
  onImageClick?: (image: GalleryImage) => void;
}

export function GalleryGrid({ images, onImageClick }: GalleryGridProps) {
  if (images.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 px-6 text-center">
        <div className="text-6xl mb-4 opacity-20">📷</div>
        <h3 className="text-xl font-semibold mb-2">No photos found</h3>
        <p className="text-muted-foreground max-w-md">
          Try adjusting your filters or search query to find what you're looking
          for.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
      {images.map((image) => (
        <GalleryImageCard
          key={image.id}
          {...image}
          onClick={() => onImageClick?.(image)}
        />
      ))}
    </div>
  );
}
