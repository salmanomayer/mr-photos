import { ImageGridItem } from "../ImageGridItem";
import forestImage from "@assets/generated_images/forest_sunlight_nature_photo.png";

export default function ImageGridItemExample() {
  return (
    <div className="p-8 max-w-xs">
      <ImageGridItem
        id="example-1"
        src={forestImage}
        title="Morning Forest Light"
        category="Nature"
        aiLabels={[
          { label: "forest", confidence: 0.95 },
          { label: "sunlight", confidence: 0.89 },
          { label: "trees", confidence: 0.92 },
        ]}
        location="Pacific Northwest"
        date="Oct 15, 2024"
        approved={true}
        onSelect={(selected) => console.log("Selected:", selected)}
        onClick={() => console.log("Image clicked")}
      />
    </div>
  );
}
