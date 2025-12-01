import { GalleryImageCard } from "../GalleryImageCard";
import forestImage from "@assets/generated_images/forest_sunlight_nature_photo.png";

export default function GalleryImageCardExample() {
  return (
    <div className="p-8 max-w-sm">
      <GalleryImageCard
        id="example-1"
        src={forestImage}
        title="Morning Forest Light"
        location="Pacific Northwest, USA"
        onClick={() => console.log("Gallery card clicked")}
      />
    </div>
  );
}
