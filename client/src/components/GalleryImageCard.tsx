import { Card } from "@/components/ui/card";
import { MapPin } from "lucide-react";

interface GalleryImageCardProps {
  id: string;
  src: string;
  title: string;
  location?: string;
  onClick?: () => void;
}

export function GalleryImageCard({
  id,
  src,
  title,
  location,
  onClick,
}: GalleryImageCardProps) {
  return (
    <Card
      className="group relative overflow-hidden cursor-pointer hover-elevate active-elevate-2 border-0"
      onClick={onClick}
      data-testid={`gallery-card-${id}`}
    >
      <div className="aspect-[4/3] relative bg-muted">
        <img
          src={src}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <div className="absolute bottom-0 left-0 right-0 p-4 text-white translate-y-full group-hover:translate-y-0 transition-transform duration-300">
          <p className="font-medium mb-1 line-clamp-1">{title}</p>
          {location && (
            <div className="flex items-center gap-1 text-xs text-white/90">
              <MapPin className="h-3 w-3" />
              <span className="line-clamp-1">{location}</span>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
