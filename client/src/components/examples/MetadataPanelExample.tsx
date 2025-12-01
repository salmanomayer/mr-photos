import { MetadataPanel } from "../MetadataPanel";
import forestImage from "@assets/generated_images/forest_sunlight_nature_photo.png";

const mockImage = {
  id: "example-1",
  title: "Morning Forest Light",
  src: forestImage,
  description: "Sunlight filtering through the misty forest trees in the early morning.",
  date: "October 15, 2024",
  location: "Pacific Northwest, USA",
  camera: "Canon EOS R5, 24-70mm f/2.8",
  aiLabels: [
    { label: "forest", confidence: 0.95 },
    { label: "sunlight", confidence: 0.89 },
    { label: "trees", confidence: 0.92 },
    { label: "nature", confidence: 0.97 },
  ],
  category: "Nature",
  approved: true,
};

export default function MetadataPanelExample() {
  return (
    <div className="h-screen">
      <MetadataPanel image={mockImage} />
    </div>
  );
}
