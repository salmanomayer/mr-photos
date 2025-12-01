import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  X,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Calendar,
  Camera,
  Download,
  Share2,
} from "lucide-react";

interface ImageDetailModalProps {
  open: boolean;
  onClose: () => void;
  image?: {
    id: string;
    src: string;
    title: string;
    description?: string;
    location?: string;
    date?: string;
    camera?: string;
    aiLabels?: string[];
  };
  onPrevious?: () => void;
  onNext?: () => void;
}

export function ImageDetailModal({
  open,
  onClose,
  image,
  onPrevious,
  onNext,
}: ImageDetailModalProps) {
  if (!image) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl h-[90vh] p-0 gap-0">
        <DialogTitle className="sr-only">{image.title}</DialogTitle>
        <div className="flex h-full">
          <div className="flex-1 relative bg-black flex items-center justify-center">
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-4 right-4 z-10 text-white hover:bg-white/20"
              onClick={onClose}
              data-testid="button-close-modal"
            >
              <X className="h-5 w-5" />
            </Button>

            {onPrevious && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/20 h-12 w-12"
                onClick={onPrevious}
                data-testid="button-previous-image"
              >
                <ChevronLeft className="h-8 w-8" />
              </Button>
            )}

            <img
              src={image.src}
              alt={image.title}
              className="max-h-full max-w-full object-contain"
            />

            {onNext && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/20 h-12 w-12"
                onClick={onNext}
                data-testid="button-next-image"
              >
                <ChevronRight className="h-8 w-8" />
              </Button>
            )}
          </div>

          <div className="w-80 md:w-96 bg-background overflow-auto">
            <div className="p-6 space-y-6">
              <div>
                <h2 className="text-xl font-semibold mb-2">{image.title}</h2>
                {image.description && (
                  <p className="text-sm text-muted-foreground">
                    {image.description}
                  </p>
                )}
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  data-testid="button-download"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  data-testid="button-share"
                >
                  <Share2 className="h-4 w-4 mr-2" />
                  Share
                </Button>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="text-sm font-semibold">Details</h3>
                {image.date && (
                  <div className="flex items-start gap-3">
                    <Calendar className="h-4 w-4 mt-0.5 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Date</p>
                      <p className="text-sm font-medium">{image.date}</p>
                    </div>
                  </div>
                )}
                {image.location && (
                  <div className="flex items-start gap-3">
                    <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Location</p>
                      <p className="text-sm font-medium">{image.location}</p>
                    </div>
                  </div>
                )}
                {image.camera && (
                  <div className="flex items-start gap-3">
                    <Camera className="h-4 w-4 mt-0.5 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Camera</p>
                      <p className="text-sm font-medium">{image.camera}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
