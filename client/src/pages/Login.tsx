import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, signupSchema } from "@shared/schema";
import { Images, ArrowLeft } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { z } from "zod";

export default function Login() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [isResetting, setIsResetting] = useState(false);

  const { data: siteSettings } = useQuery({
    queryKey: ["/api/site-settings"],
    queryFn: async () => {
      const response = await fetch("/api/site-settings");
      if (!response.ok) throw new Error("Failed to fetch site settings");
      return response.json();
    },
    staleTime: 1000 * 60 * 60, // 1 hour
  });

  const form = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const signupForm = useForm({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: any) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "Logged in successfully",
        });
        setLocation("/admin");
      } else {
        const error = await response.json();
        toast({
          title: "Error",
          description: error.error || "Login failed",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Login failed",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const onSignupSubmit = async (values: any) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (response.ok) {
        toast({ title: "Success", description: "Account created" });
        setLocation("/admin");
      } else {
        const error = await response.json();
        toast({ title: "Error", description: error.error || "Signup failed", variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Signup failed", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!resetEmail.trim()) {
      toast({ title: "Error", description: "Please enter your email", variant: "destructive" });
      return;
    }

    setIsResetting(true);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resetEmail }),
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "Password reset link sent to your email",
        });
        setShowReset(false);
        setResetEmail("");
      } else {
        const error = await response.json();
        toast({
          title: "Error",
          description: error.error || "Failed to send reset link",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send reset link",
        variant: "destructive",
      });
    } finally {
      setIsResetting(false);
    }
  };

  const logoSrc = siteSettings?.logoFilename ? `/uploads/${siteSettings.logoFilename}` : null;

  if (showReset) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
        <Card className="w-full max-w-md">
          <div className="p-8">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowReset(false)}
              className="mb-4"
              data-testid="button-back-to-login"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Login
            </Button>

            <h1 className="text-2xl font-bold mb-2">Reset Password</h1>
            <p className="text-muted-foreground mb-6">Enter your email to receive a password reset link</p>

            <div className="space-y-4">
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    placeholder="your@email.com"
                    type="email"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    disabled={isResetting}
                    data-testid="input-reset-email"
                  />
                </FormControl>
              </FormItem>

              <Button
                onClick={handlePasswordReset}
                disabled={isResetting}
                className="w-full"
                data-testid="button-send-reset"
              >
                {isResetting ? "Sending..." : "Send Reset Link"}
              </Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  if (showSignup) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
        <Card className="w-full max-w-md">
          <div className="p-8">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowSignup(false)}
              className="mb-4"
              data-testid="button-back-to-login"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Login
            </Button>

            <h1 className="text-2xl font-bold mb-2">Create Account</h1>
            <p className="text-muted-foreground mb-6">Sign up to access the admin panel</p>

            <Form {...signupForm}>
              <form onSubmit={signupForm.handleSubmit(onSignupSubmit)} className="space-y-4">
                <FormField
                  control={signupForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Your name" type="text" disabled={isLoading} data-testid="input-signup-name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={signupForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input placeholder="your@email.com" type="email" disabled={isLoading} data-testid="input-signup-email" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={signupForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input placeholder="••••••••" type="password" disabled={isLoading} data-testid="input-signup-password" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" className="w-full" disabled={isLoading} data-testid="button-signup">
                  {isLoading ? "Creating..." : "Create Account"}
                </Button>
              </form>
            </Form>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
      <Card className="w-full max-w-md">
        <div className="p-8">
          <div className="flex justify-center mb-6">
            {logoSrc ? (
              <img
                src={logoSrc}
                alt={siteSettings?.siteName || "MagicGallery"}
                className="h-12 w-12 object-contain"
                data-testid="img-site-logo"
              />
            ) : (
              <div className="h-12 w-12 rounded-md bg-primary flex items-center justify-center">
                <Images className="h-7 w-7 text-primary-foreground" />
              </div>
            )}
          </div>
          
          <h1 className="text-2xl font-bold text-center mb-2" data-testid="text-site-name">
            {siteSettings?.siteName || "MagicGallery"}
          </h1>
          <p className="text-center text-muted-foreground mb-8">Admin Panel Login</p>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="admin@example.com"
                        type="email"
                        disabled={isLoading}
                        data-testid="input-email"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="••••••••"
                        type="password"
                        disabled={isLoading}
                        data-testid="input-password"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                className="w-full"
                disabled={isLoading}
                data-testid="button-login"
              >
                {isLoading ? "Logging in..." : "Login"}
              </Button>
            </form>
          </Form>

          <Button
            variant="ghost"
            className="w-full mt-2"
            onClick={() => setShowReset(true)}
            data-testid="button-forgot-password"
          >
            Forgot Password?
          </Button>

          <Button
            variant="outline"
            className="w-full mt-2"
            onClick={() => setShowSignup(true)}
            data-testid="button-create-account"
          >
            Create Account
          </Button>

          {siteSettings?.footerText && (
            <div className="mt-6 pt-4 border-t text-center text-xs text-muted-foreground">
              <p data-testid="text-footer">{siteSettings.footerText}</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
