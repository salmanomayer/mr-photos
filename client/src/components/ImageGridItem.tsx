import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { GripVertical, MapPin, Calendar } from "lucide-react";

interface ImageGridItemProps {
  id: string;
  src: string;
  title: string;
  category?: string;
  aiLabels?: Array<{ label: string; confidence: number }>;
  location?: string;
  date?: string;
  approved?: boolean;
  selected?: boolean;
  onSelect?: (selected: boolean) => void;
  onClick?: () => void;
}

export function ImageGridItem({
  id,
  src,
  title,
  category,
  aiLabels = [],
  location,
  date,
  approved = false,
  selected = false,
  onSelect,
  onClick,
}: ImageGridItemProps) {
  const [isHovered, setIsHovered] = useState(false);

  const topLabel = aiLabels[0];

  return (
    <Card
      className="group relative overflow-hidden cursor-pointer hover-elevate active-elevate-2"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
      data-testid={`image-card-${id}`}
    >
      <div className="aspect-square relative bg-muted">
        <img src={src} alt={title} className="w-full h-full object-cover" />

        <div
          className={`absolute top-2 left-2 transition-opacity ${
            isHovered || selected ? "opacity-100" : "opacity-0"
          }`}
        >
          <Checkbox
            checked={selected}
            onCheckedChange={(checked) => {
              onSelect?.(checked as boolean);
            }}
            onClick={(e) => e.stopPropagation()}
            className="bg-background border-2"
            data-testid={`checkbox-select-${id}`}
          />
        </div>

        <div
          className={`absolute top-2 right-2 transition-opacity ${
            isHovered ? "opacity-100" : "opacity-0"
          }`}
        >
          <div className="p-1 bg-background/80 backdrop-blur-sm rounded-md cursor-grab">
            <GripVertical className="h-4 w-4" />
          </div>
        </div>

        {approved && (
          <div className="absolute top-2 right-2">
            <Badge className="bg-green-600">Published</Badge>
          </div>
        )}

        {topLabel && (
          <div className="absolute bottom-2 left-2">
            <Badge variant="secondary" className="text-xs">
              {topLabel.label} {Math.round(topLabel.confidence * 100)}%
            </Badge>
          </div>
        )}

        {category && (
          <div className="absolute bottom-2 right-2">
            <Badge variant="default">{category}</Badge>
          </div>
        )}
      </div>

      <div className="p-3 space-y-2">
        <p className="text-sm font-medium truncate">{title}</p>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          {date && (
            <div className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              <span>{date}</span>
            </div>
          )}
          {location && (
            <div className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              <span className="truncate">{location}</span>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
