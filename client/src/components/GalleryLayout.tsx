import { Link } from "wouter";
import { Images, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./ThemeToggle";
import { useQuery } from "@tanstack/react-query";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";

interface GalleryLayoutProps {
  children: React.ReactNode;
}

export function GalleryLayout({ children }: GalleryLayoutProps) {
  const { data: siteSettings } = useQuery({
    queryKey: ["/api/site-settings"],
    queryFn: async () => {
      try {
        const res = await fetch("/api/site-settings");
        if (!res.ok) throw new Error("Failed to fetch");
        return res.json();
      } catch {
        return { siteName: "MagicGallery", siteDescription: "Intelligent photo gallery", footerText: "© 2024 MagicGallery" };
      }
    },
  });

  const siteName = siteSettings?.siteName || "MagicGallery";
  const siteDescription = siteSettings?.siteDescription || "Intelligent photo gallery with AI-powered organization and beautiful layouts.";
  const footerText = siteSettings?.footerText || "© 2024 MagicGallery. All rights reserved.";

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/gallery" className="flex items-center gap-2 hover-elevate px-2 py-1 rounded-md">
            <div className="h-8 w-8 rounded-md bg-primary flex items-center justify-center">
              <Images className="h-5 w-5 text-primary-foreground" />
            </div>
            <div className="hidden sm:block">
              <h1 className="font-semibold text-lg">{siteName}</h1>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Link href="/gallery" className="text-sm font-medium hover-elevate px-3 py-2 rounded-md" data-testid="nav-gallery">
              Gallery
            </Link>
            <Link href="/" className="text-sm font-medium hover-elevate px-3 py-2 rounded-md" data-testid="nav-home">
              Home
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Sheet>
              <SheetTrigger asChild className="md:hidden">
                <Button variant="ghost" size="icon" data-testid="button-menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right">
                <nav className="flex flex-col gap-4 mt-8">
                  <Link href="/gallery" className="text-lg font-medium hover-elevate px-4 py-2 rounded-md">
                    Gallery
                  </Link>
                  <Link href="/" className="text-lg font-medium hover-elevate px-4 py-2 rounded-md">
                    Home
                  </Link>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
      <main>{children}</main>
      <footer className="border-t mt-24 bg-muted/30">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="h-8 w-8 rounded-md bg-primary flex items-center justify-center">
                  <Images className="h-5 w-5 text-primary-foreground" />
                </div>
                <h3 className="font-semibold">{siteName}</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                {siteDescription}
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="/gallery" className="hover:text-foreground">
                    Gallery
                  </Link>
                </li>
                <li>
                  <Link href="/" className="hover:text-foreground">
                    Home
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Contact</h4>
              <p className="text-sm text-muted-foreground">
                Questions or feedback? We'd love to hear from you.
              </p>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">
            {footerText}
          </div>
        </div>
      </footer>
    </div>
  );
}
