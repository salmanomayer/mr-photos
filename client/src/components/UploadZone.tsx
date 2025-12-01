import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Camera, X, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

interface UploadedFile {
  id: string;
  file: File;
  preview: string;
  progress: number;
  analyzing: boolean;
}

interface UploadZoneProps {
  onImageAnalyzed?: (file: File) => void | Promise<void>;
}

export function UploadZone({ onImageAnalyzed }: UploadZoneProps) {
  const [files, setFiles] = useState<UploadedFile[]>([]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newFiles = acceptedFiles.map((file) => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      preview: URL.createObjectURL(file),
      progress: 0,
      analyzing: false,
    }));

    setFiles((prev) => [...prev, ...newFiles]);

    newFiles.forEach((uploadedFile) => {
      simulateUpload(uploadedFile.id, uploadedFile.file);
    });
  }, [onImageAnalyzed]);

  const simulateUpload = async (id: string, file: File) => {
    const interval = setInterval(() => {
      setFiles((prev) =>
        prev.map((f) => {
          if (f.id === id) {
            const newProgress = Math.min(f.progress + 10, 100);
            const isComplete = newProgress === 100;
            return {
              ...f,
              progress: newProgress,
              analyzing: isComplete && !f.analyzing ? true : f.analyzing,
            };
          }
          return f;
        })
      );
    }, 200);

    setTimeout(async () => {
      clearInterval(interval);
      if (onImageAnalyzed) {
        await onImageAnalyzed(file);
      }
      setFiles((prev) =>
        prev.filter((f) => f.id !== id)
      );
    }, 3000);
  };

  const removeFile = (id: string) => {
    setFiles((prev) => {
      const file = prev.find((f) => f.id === id);
      if (file) URL.revokeObjectURL(file.preview);
      return prev.filter((f) => f.id !== id);
    });
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".png", ".jpg", ".jpeg", ".webp"],
    },
  });

  return (
    <div className="space-y-6">
      <div
        {...getRootProps()}
        className={`border-2 border-dashed cursor-pointer transition-colors rounded-lg overflow-hidden ${
          isDragActive
            ? "border-primary bg-primary/5"
            : "border-muted-foreground/20 bg-muted/50 hover:bg-muted/70"
        }`}
        data-testid="dropzone-upload"
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center justify-center py-12 px-6">
          <Camera
            className={`h-16 w-16 mb-4 ${
              isDragActive ? "text-primary" : "text-muted-foreground/60"
            }`}
          />
          <h3 className="text-xl font-semibold mb-2">
            Drag & drop or click to select photos
          </h3>
          <p className="text-sm text-muted-foreground text-center">
            Supports JPG, PNG, WebP • Select multiple files at once
          </p>
        </div>
      </div>

      {files.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold mb-4">
            Uploading {files.length} {files.length === 1 ? "file" : "files"}
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {files.map((uploadedFile) => (
              <Card key={uploadedFile.id} className="relative overflow-hidden">
                <div className="aspect-square relative">
                  <img
                    src={uploadedFile.preview}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center">
                    {uploadedFile.analyzing ? (
                      <div className="text-center">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2 text-primary" />
                        <p className="text-xs font-medium">Analyzing...</p>
                      </div>
                    ) : uploadedFile.progress < 100 ? (
                      <div className="w-full px-4">
                        <Progress value={uploadedFile.progress} className="mb-2" />
                        <p className="text-xs text-center font-medium">
                          {uploadedFile.progress}%
                        </p>
                      </div>
                    ) : (
                      <Badge variant="default" className="bg-green-600">
                        Complete
                      </Badge>
                    )}
                  </div>
                  <Button
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2 h-6 w-6"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFile(uploadedFile.id);
                    }}
                    data-testid={`button-remove-${uploadedFile.id}`}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
                <div className="p-2">
                  <p className="text-xs truncate font-medium">
                    {uploadedFile.file.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {(uploadedFile.file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
