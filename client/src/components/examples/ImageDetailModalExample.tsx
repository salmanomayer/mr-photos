import { useState } from "react";
import { ImageDetailModal } from "../ImageDetailModal";
import { Button } from "@/components/ui/button";
import forestImage from "@assets/generated_images/forest_sunlight_nature_photo.png";

const mockImage = {
  id: "1",
  src: forestImage,
  title: "Morning Forest Light",
  description: "Sunlight filtering through the misty forest trees in the early morning, creating a magical atmosphere.",
  location: "Pacific Northwest, USA",
  date: "October 15, 2024",
  camera: "Canon EOS R5, 24-70mm f/2.8, ISO 400",
  aiLabels: ["forest", "sunlight", "trees", "nature", "landscape", "morning"],
};

export default function ImageDetailModalExample() {
  const [open, setOpen] = useState(false);

  return (
    <div className="p-8">
      <Button onClick={() => setOpen(true)} data-testid="button-open-modal">
        Open Image Detail Modal
      </Button>
      <ImageDetailModal
        open={open}
        onClose={() => setOpen(false)}
        image={mockImage}
        onPrevious={() => console.log("Previous image")}
        onNext={() => console.log("Next image")}
      />
    </div>
  );
}
