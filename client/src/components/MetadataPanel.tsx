import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  MapPin,
  Calendar,
  Camera,
  Tag,
  CheckCircle,
  X,
} from "lucide-react";
import { useState } from "react";

interface MetadataPanelProps {
  image?: {
    id: string;
    title: string;
    src: string;
    description?: string;
    date?: string;
    location?: string;
    camera?: string;
    aiLabels?: Array<{ label: string; confidence: number }>;
    category?: string;
    approved?: boolean;
  };
  onClose?: () => void;
  onDelete?: (id: string) => void;
  onPublish?: (id: string) => void;
}

export function MetadataPanel({ image, onClose, onDelete, onPublish }: MetadataPanelProps) {
  const [description, setDescription] = useState(image?.description || "");

  if (!image) {
    return (
      <Card className="w-80 p-6 h-full flex items-center justify-center">
        <div className="text-center text-muted-foreground">
          <Tag className="h-12 w-12 mx-auto mb-3 opacity-50" />
          <p className="text-sm">Select an image to view details</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="w-80 h-full overflow-auto">
      <div className="sticky top-0 bg-card z-10 p-4 border-b flex items-center justify-between">
        <h3 className="font-semibold">Image Details</h3>
        {onClose && (
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={onClose}
            data-testid="button-close-metadata"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      <div className="p-4 space-y-6">
        <div className="aspect-square rounded-md overflow-hidden bg-muted">
          <img
            src={image.src}
            alt={image.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div>
          <h4 className="font-semibold mb-2">{image.title}</h4>
          <div className="flex items-center gap-2">
            {image.approved ? (
              <Badge className="bg-green-600">
                <CheckCircle className="h-3 w-3 mr-1" />
                Published
              </Badge>
            ) : (
              <Badge variant="secondary">Draft</Badge>
            )}
            {image.category && <Badge variant="default">{image.category}</Badge>}
          </div>
        </div>

        <Separator />

        <div className="space-y-3">
          <h5 className="text-sm font-semibold">Description</h5>
          <Textarea
            placeholder="Add a description..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="resize-none"
            rows={3}
            data-testid="textarea-description"
          />
        </div>

        <Separator />

        <div className="space-y-3">
          <h5 className="text-sm font-semibold">Metadata</h5>
          <div className="space-y-2 text-sm">
            {image.date && (
              <div className="flex items-start gap-2">
                <Calendar className="h-4 w-4 mt-0.5 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Date</p>
                  <p className="font-medium">{image.date}</p>
                </div>
              </div>
            )}
            {image.location && (
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Location</p>
                  <p className="font-medium">{image.location}</p>
                </div>
              </div>
            )}
            {image.camera && (
              <div className="flex items-start gap-2">
                <Camera className="h-4 w-4 mt-0.5 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Camera</p>
                  <p className="font-medium">{image.camera}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {image.aiLabels && image.aiLabels.length > 0 && (
          <>
            <Separator />
            <div className="space-y-3">
              <h5 className="text-sm font-semibold">AI Labels</h5>
              <div className="flex flex-wrap gap-2">
                {image.aiLabels.map((label, idx) => (
                  <Badge key={idx} variant="secondary" className="text-xs">
                    {label.label} {Math.round(label.confidence * 100)}%
                  </Badge>
                ))}
              </div>
            </div>
          </>
        )}

        <Separator />

        <div className="space-y-2">
          <div className="flex gap-2">
            {!image.approved && onPublish && (
              <Button
                className="flex-1"
                onClick={() => onPublish(image.id)}
                data-testid="button-publish"
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Publish
              </Button>
            )}
            {onDelete && (
              <Button
                variant="destructive"
                className="flex-1"
                onClick={() => onDelete(image.id)}
                data-testid="button-delete-image"
              >
                Delete
              </Button>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
