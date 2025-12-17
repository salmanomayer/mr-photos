import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
  Upload,
  Images,
  FolderOpen,
  Settings,
  LayoutDashboard,
  User,
  LogOut,
  ChevronDown,
  Key,
  Image,
  FileText,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  SidebarHeader,
  SidebarFooter,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
} from "@/components/ui/sidebar";
import { ThemeToggle } from "./ThemeToggle";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const menuItems = [
  {
    title: "Dashboard",
    url: "/admin",
    icon: LayoutDashboard,
  },
  {
    title: "Upload",
    url: "/admin/upload",
    icon: Upload,
  },
  {
    title: "Images",
    url: "/admin/images",
    icon: Images,
  },
  {
    title: "Categories",
    url: "/admin/categories",
    icon: FolderOpen,
  },
  {
    title: "Users",
    url: "/admin/users",
    icon: User,
  },
  {
    title: "Settings",
    url: "/admin/settings",
    icon: Settings,
    submenu: [
      { title: "API Settings", url: "/admin/settings/api", icon: Key },
      { title: "Logo & Header", url: "/admin/settings/logo", icon: Image },
      { title: "Footer", url: "/admin/settings/footer", icon: FileText },
      { title: "Banner", url: "/admin/banner", icon: Image },
    ],
  },
];

interface AdminLayoutProps {
  children: React.ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const [location, setLocation] = useLocation();
  const settingsUrls = menuItems.find((item) => item.title === "Settings")?.submenu?.map((s) => s.url) ?? [];
  const [expandedSettings, setExpandedSettings] = useState(
    location.startsWith("/admin/settings") || settingsUrls.includes(location)
  );

  useEffect(() => {
    const shouldExpand = location.startsWith("/admin/settings") || settingsUrls.includes(location);
    setExpandedSettings(shouldExpand);
  }, [location]);

  const { data: siteSettings } = useQuery({
    queryKey: ["/api/site-settings"],
    queryFn: async () => {
      try {
        const res = await fetch("/api/site-settings");
        if (!res.ok) throw new Error("Failed to fetch");
        return res.json();
      } catch {
        return { siteName: "MagicGallery", footerText: "© 2024 MagicGallery" };
      }
    },
  });

  const siteName = siteSettings?.siteName || "MagicGallery";
  const logoFilename = siteSettings?.logoFilename;
  const footerText = siteSettings?.footerText || "© 2024 MagicGallery";
  const logoSrc = logoFilename ? `/uploads/${logoFilename}` : null;

  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <Sidebar>
          <SidebarHeader className="border-b px-6 py-4">
            <div className="flex items-center gap-2">
              {logoSrc ? (
                <img
                  src={logoSrc}
                  alt={siteName}
                  className="h-8 w-8 object-contain"
                  data-testid="img-admin-logo"
                />
              ) : (
                <div className="h-8 w-8 rounded-md bg-primary flex items-center justify-center">
                  <Images className="h-5 w-5 text-primary-foreground" />
                </div>
              )}
              <div>
                <h1 className="font-semibold text-sm" data-testid="text-admin-site-name">{siteName}</h1>
                <p className="text-xs text-muted-foreground">Admin Panel</p>
              </div>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Management</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {menuItems.map((item: any) => (
                    <SidebarMenuItem key={item.title}>
                      {item.submenu ? (
                        <>
                          <SidebarMenuButton
                            onClick={() => setExpandedSettings(!expandedSettings)}
                            isActive={location.startsWith("/admin/settings") || settingsUrls.includes(location)}
                            data-testid={`nav-${item.title.toLowerCase()}`}
                            className="cursor-pointer"
                          >
                            <item.icon className="h-4 w-4" />
                            <span>{item.title}</span>
                            <ChevronDown className={`ml-auto h-4 w-4 transition-transform ${expandedSettings ? "rotate-180" : ""}`} />
                          </SidebarMenuButton>
                          {expandedSettings && (
                            <SidebarMenuSub>
                              {item.submenu.map((subitem: any) => (
                                <SidebarMenuSubItem key={subitem.title}>
                                  <SidebarMenuSubButton
                                    asChild
                                    isActive={location === subitem.url}
                                    data-testid={`nav-${subitem.title.toLowerCase().replace(" ", "-")}`}
                                  >
                                    <Link href={subitem.url}>
                                      <subitem.icon className="h-4 w-4" />
                                      <span>{subitem.title}</span>
                                    </Link>
                                  </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                              ))}
                            </SidebarMenuSub>
                          )}
                        </>
                      ) : (
                        <SidebarMenuButton
                          asChild
                          isActive={location === item.url}
                          data-testid={`nav-${item.title.toLowerCase()}`}
                        >
                          <Link href={item.url}>
                            <item.icon className="h-4 w-4" />
                            <span>{item.title}</span>
                          </Link>
                        </SidebarMenuButton>
                      )}
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter className="border-t">
            <Button asChild variant="outline" className="w-full justify-start" data-testid="button-profile">
              <Link href="/admin/profile">
                <User className="h-4 w-4 mr-2" />
                Profile
              </Link>
            </Button>
          </SidebarFooter>
        </Sidebar>

        <div className="flex flex-col flex-1">
          <header className="flex items-center justify-between p-4 border-b bg-background dark:bg-card">
            <div className="flex items-center gap-2">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <h2 className="font-semibold text-foreground">
                {(location === "/admin/profile" ? "Profile" : menuItems.find((item) => item.url === location)?.title) ||
                  "Admin"}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" data-testid="button-user-menu" className="text-foreground dark:text-foreground">
                    <User className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="bg-background dark:bg-card border-border text-foreground dark:text-foreground">
                  <DropdownMenuItem
                    onClick={() => setLocation("/admin/profile")}
                    data-testid="menu-profile"
                    className="text-foreground dark:text-foreground cursor-pointer"
                  >
                    <User className="h-4 w-4 mr-2" />
                    My Profile
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-border dark:bg-border" />
                  <DropdownMenuItem
                    onClick={async () => {
                      await fetch("/api/auth/logout", { method: "POST" });
                      setLocation("/login");
                    }}
                    data-testid="menu-logout"
                    className="text-destructive cursor-pointer"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>
          <main className="flex-1 overflow-auto p-6">{children}</main>
          <footer className="border-t bg-muted/30 p-4 text-center text-sm text-muted-foreground">
            {footerText}
          </footer>
        </div>
      </div>
    </SidebarProvider>
  );
}
