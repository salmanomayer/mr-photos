import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Login from "@/pages/Login";
import AdminDashboard from "@/pages/AdminDashboard";
import AdminUpload from "@/pages/AdminUpload";
import AdminImages from "@/pages/AdminImages";
import AdminCategories from "@/pages/AdminCategories";
import AdminProfile from "@/pages/AdminProfile";
import AdminSettings from "@/pages/AdminSettings";
import AdminBanner from "@/pages/AdminBanner";
import Home from "@/pages/Home";
import GalleryHome from "@/pages/GalleryHome";

// Auth is disabled: all routes are always accessible.
function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      {/* Login route kept for compatibility, but not used when auth is disabled */}
      <Route path="/login" component={Login} />
      <Route path="/gallery" component={GalleryHome} />
      
      <Route path="/admin">
        {() => <ProtectedRoute component={AdminDashboard} />}
      </Route>
      <Route path="/admin/upload">
        {() => <ProtectedRoute component={AdminUpload} />}
      </Route>
      <Route path="/admin/images">
        {() => <ProtectedRoute component={AdminImages} />}
      </Route>
      <Route path="/admin/categories">
        {() => <ProtectedRoute component={AdminCategories} />}
      </Route>
      <Route path="/admin/profile">
        {() => <ProtectedRoute component={AdminProfile} />}
      </Route>
      <Route path="/admin/settings/:section?">
        {() => <ProtectedRoute component={AdminSettings} />}
      </Route>
      <Route path="/admin/banner">
        {() => <ProtectedRoute component={AdminBanner} />}
      </Route>
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
