import { Button } from "@/components/ui/button";
import { ArrowRight, Search } from "lucide-react";
import heroImage from "@assets/generated_images/hero_landscape_sunset_mountains.png";

export function HeroSection() {
  return (
    <div className="relative h-[70vh] md:h-screen w-full overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70" />
      </div>

      <div className="relative h-full flex flex-col items-center justify-center text-center px-6 text-white">
        <h1 className="text-4xl md:text-6xl font-bold mb-4 max-w-4xl">
          Your Memories, Beautifully Organized
        </h1>
        <p className="text-lg md:text-xl mb-8 max-w-2xl text-white/90">
          Explore thousands of photos automatically categorized with AI. Discover
          moments by location, time, and content.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <Button
            size="lg"
            variant="default"
            className="bg-primary hover:bg-primary/90"
            data-testid="button-explore-gallery"
          >
            <Search className="mr-2 h-5 w-5" />
            Explore Gallery
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="bg-background/20 backdrop-blur-md border-white/30 text-white hover:bg-background/30"
            data-testid="button-learn-more"
          >
            Learn More
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
        <div className="mt-12 flex items-center gap-8 text-sm">
          <div>
            <p className="text-3xl font-bold">2,450+</p>
            <p className="text-white/80">Photos</p>
          </div>
          <div className="h-12 w-px bg-white/30" />
          <div>
            <p className="text-3xl font-bold">12</p>
            <p className="text-white/80">Categories</p>
          </div>
          <div className="h-12 w-px bg-white/30" />
          <div>
            <p className="text-3xl font-bold">48</p>
            <p className="text-white/80">Locations</p>
          </div>
        </div>
      </div>
    </div>
  );
}
