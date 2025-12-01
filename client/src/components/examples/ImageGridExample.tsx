import { ImageGrid } from "../ImageGrid";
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
    category: "Nature",
    aiLabels: [
      { label: "forest", confidence: 0.95 },
      { label: "sunlight", confidence: 0.89 },
    ],
    location: "Pacific Northwest",
    date: "Oct 15, 2024",
    approved: true,
  },
  {
    id: "2",
    src: cityImage,
    title: "Neon City Nights",
    category: "Urban",
    aiLabels: [
      { label: "city", confidence: 0.93 },
      { label: "night", confidence: 0.91 },
    ],
    location: "Tokyo, Japan",
    date: "Sep 8, 2024",
    approved: false,
  },
  {
    id: "3",
    src: eagleImage,
    title: "Eagle in Flight",
    category: "Wildlife",
    aiLabels: [
      { label: "bird", confidence: 0.97 },
      { label: "eagle", confidence: 0.94 },
    ],
    location: "Alaska",
    date: "Aug 22, 2024",
    approved: true,
  },
  {
    id: "4",
    src: flowerImage,
    title: "Morning Dew",
    category: "Macro",
    aiLabels: [
      { label: "flower", confidence: 0.96 },
      { label: "macro", confidence: 0.88 },
    ],
    date: "Jul 5, 2024",
    approved: true,
  },
  {
    id: "5",
    src: templeImage,
    title: "Ancient Temple",
    category: "Travel",
    aiLabels: [
      { label: "architecture", confidence: 0.92 },
      { label: "temple", confidence: 0.90 },
    ],
    location: "Angkor Wat",
    date: "Jun 12, 2024",
    approved: false,
  },
];

export default function ImageGridExample() {
  return (
    <div className="p-8">
      <ImageGrid
        images={mockImages}
        onImageClick={(image) => console.log("Image clicked:", image)}
      />
    </div>
  );
}
