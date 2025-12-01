import { GalleryGrid } from "../GalleryGrid";
import forestImage from "@assets/generated_images/forest_sunlight_nature_photo.png";
import cityImage from "@assets/generated_images/urban_city_night_photography.png";
import eagleImage from "@assets/generated_images/eagle_flight_wildlife_photo.png";
import flowerImage from "@assets/generated_images/macro_flower_dewdrops_photo.png";
import templeImage from "@assets/generated_images/ancient_temple_travel_photo.png";

const mockImages = [
  {
    id: "1",
    src: forestImage,
    title: "Morning Forest Light",
    location: "Pacific Northwest",
  },
  {
    id: "2",
    src: cityImage,
    title: "Neon City Nights",
    location: "Tokyo, Japan",
  },
  {
    id: "3",
    src: eagleImage,
    title: "Eagle in Flight",
    location: "Alaska",
  },
  {
    id: "4",
    src: flowerImage,
    title: "Morning Dew",
  },
  {
    id: "5",
    src: templeImage,
    title: "Ancient Temple",
    location: "Angkor Wat",
  },
  {
    id: "6",
    src: forestImage,
    title: "Misty Mountains",
    location: "Swiss Alps",
  },
];

export default function GalleryGridExample() {
  return (
    <div className="p-8">
      <GalleryGrid
        images={mockImages}
        onImageClick={(image) => console.log("Image clicked:", image)}
      />
    </div>
  );
}
