import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ArrowRight, Search, ChevronLeft, ChevronRight } from "lucide-react";

interface Banner {
  id: number;
  title: string;
  subtitle?: string;
  imageFilename: string;
  description?: string;
  isActive: boolean;
}

export function HeroSlider() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const { data: banners = [], isLoading } = useQuery<Banner[]>({
    queryKey: ["/api/banners"],
    queryFn: async () => {
      const res = await fetch("/api/banners");
      if (!res.ok) throw new Error("Failed to fetch banners");
      const all: Banner[] = await res.json();
      return all.filter((b: Banner) => b.isActive);
    },
  });

  const slides = banners.map((banner: Banner) => ({
    id: banner.id,
    image: `/uploads/${banner.imageFilename}`,
    title: banner.title,
    subtitle: banner.subtitle || banner.description || "Explore our gallery",
  }));

  useEffect(() => {
    setCurrentSlide(0);
  }, [banners.length]);

  useEffect(() => {
    if (slides.length === 0) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const goToPrevious = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goToNext = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  if (isLoading) {
    return (
      <div className="relative h-screen w-full overflow-hidden bg-muted flex items-center justify-center">
        <div className="text-muted-foreground">Loading banners...</div>
      </div>
    );
  }

  if (slides.length === 0) {
    return (
      <div className="relative h-screen w-full overflow-hidden bg-muted flex items-center justify-center">
        <div className="text-center text-muted-foreground">
          <p className="text-lg">No active banners to display</p>
          <p className="text-sm">Create banners in the admin panel</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-screen w-full overflow-hidden">
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            index === currentSlide ? "opacity-100" : "opacity-0"
          }`}
        >
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${slide.image})` }}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70" />
          </div>
        </div>
      ))}

      <div className="relative h-full flex flex-col items-center justify-center text-center px-6 text-white z-10">
        {slides[currentSlide] && (
          <>
            <h1 className="text-4xl md:text-6xl font-bold mb-4 max-w-4xl transition-all duration-500">
              {slides[currentSlide].title}
            </h1>
            <p className="text-lg md:text-xl mb-8 max-w-2xl text-white/90 transition-all duration-500">
              {slides[currentSlide].subtitle}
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
          </>
        )}
      </div>

      <Button
        variant="ghost"
        size="icon"
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 text-white hover:bg-white/20 h-12 w-12"
        onClick={goToPrevious}
        data-testid="button-slide-previous"
      >
        <ChevronLeft className="h-8 w-8" />
      </Button>

      <Button
        variant="ghost"
        size="icon"
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 text-white hover:bg-white/20 h-12 w-12"
        onClick={goToNext}
        data-testid="button-slide-next"
      >
        <ChevronRight className="h-8 w-8" />
      </Button>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex gap-2">
        {slides.map((_: any, index: number) => (
          <button
            key={index}
            className={`h-2 rounded-full transition-all duration-300 ${
              index === currentSlide
                ? "w-8 bg-white"
                : "w-2 bg-white/50 hover:bg-white/70"
            }`}
            onClick={() => goToSlide(index)}
            data-testid={`button-slide-indicator-${index}`}
          />
        ))}
      </div>
    </div>
  );
}
