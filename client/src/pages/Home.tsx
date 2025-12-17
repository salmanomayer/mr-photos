import { GalleryLayout } from "@/components/GalleryLayout";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { HeroSlider } from "@/components/HeroSlider";
import { Images, Zap, Shield } from "lucide-react";

export default function Home() {
  return (
    <GalleryLayout>
      <HeroSlider />
      
      <div className="container mx-auto px-4 py-8 md:py-16">
        <section className="text-center mb-12 md:mb-20">
          <h1 className="text-3xl md:text-5xl font-bold mb-3 md:mb-4">Welcome to MagicGallery</h1>
          <p className="text-base md:text-xl text-muted-foreground mb-6 md:mb-8 max-w-2xl mx-auto">
            An intelligent personal photo gallery system powered by advanced AI vision technology. 
            Automatically categorize, analyze, and showcase your photos with intelligent metadata extraction.
          </p>
          <Link href="/gallery" asChild>
            <Button size="lg" className="bg-[hsl(var(--sweet-green))] hover:bg-[hsl(var(--sweet-green)/0.9)] text-white">
              Explore Gallery
            </Button>
          </Link>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8 mb-12 md:mb-20">
          <div className="p-6 md:p-8 rounded-lg border bg-card hover-elevate">
            <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mb-4">
              <Zap className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg md:text-xl font-semibold mb-2">AI-Powered Analysis</h3>
            <p className="text-sm md:text-base text-muted-foreground">
              Automatic photo categorization and object detection using multi-provider AI vision APIs including Google Vision, Clarifai, and Azure AI.
            </p>
          </div>

          <div className="p-6 md:p-8 rounded-lg border bg-card hover-elevate">
            <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mb-4">
              <Images className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg md:text-xl font-semibold mb-2">Smart Organization</h3>
            <p className="text-sm md:text-base text-muted-foreground">
              Organize your photos into multiple categories with full metadata persistence including EXIF data and extracted text recognition.
            </p>
          </div>

          <div className="p-6 md:p-8 rounded-lg border bg-card hover-elevate">
            <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mb-4">
              <Shield className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg md:text-xl font-semibold mb-2">Responsive Design</h3>
            <p className="text-sm md:text-base text-muted-foreground">
              Beautiful, fully responsive web application with admin management panel and dynamic site settings customization.
            </p>
          </div>
        </section>

        <section className="text-center py-8 md:py-12 border-t">
          <h2 className="text-2xl md:text-3xl font-bold mb-3 md:mb-4">Start Exploring</h2>
          <p className="text-sm md:text-base text-muted-foreground mb-6 md:mb-8">
            Browse our intelligent photo gallery and discover the power of AI-driven image management.
          </p>
          <Link href="/gallery" asChild>
            <Button variant="outline" size="lg">
              View Gallery
            </Button>
          </Link>
        </section>
      </div>
    </GalleryLayout>
  );
}
