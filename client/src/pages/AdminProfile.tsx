import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { AdminLayout } from "@/components/AdminLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { profileUpdateSchema } from "@shared/schema";
import { Loader2 } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";

export default function AdminProfile() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: user } = useQuery<{ user?: { id: number; email: string; name: string; role?: string } }>({
    queryKey: ["/api/auth/me"],
  });

  const form = useForm({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      name: user?.user?.name || "",
      email: user?.user?.email || "",
      currentPassword: "",
      newPassword: "",
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (values: any) => {
      return apiRequest("PUT", "/api/auth/profile", values);
    },
    onSuccess: (_, values) => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      toast({
        title: "Success",
        description: "Profile updated successfully",
      });
      form.reset({
        name: values.name,
        email: values.email,
        currentPassword: "",
        newPassword: "",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to update profile",
        variant: "destructive",
      });
    },
  });

  // Update form values when user data loads
  useEffect(() => {
    if (user?.user) {
      form.reset({
        name: user.user.name || "",
        email: user.user.email || "",
        currentPassword: "",
        newPassword: "",
      });
    }
  }, [user, form]);

  const onSubmit = async (values: any) => {
    updateMutation.mutate(values);
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
      setLocation("/login");
    } catch (error) {
      toast({
        title: "Error",
        description: "Logout failed",
        variant: "destructive",
      });
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-2xl">
        <div>
          <h1 className="text-3xl font-bold mb-2">Admin Profile</h1>
          <p className="text-muted-foreground">Manage your account settings</p>
        </div>

        <Card className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Your name" disabled={updateMutation.isPending} data-testid="input-profile-name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="your@email.com" disabled={updateMutation.isPending} data-testid="input-profile-email" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="border-t pt-6">
                <h3 className="font-semibold mb-4">Change Password</h3>

                <FormField
                  control={form.control}
                  name="currentPassword"
                  render={({ field }) => (
                    <FormItem className="mb-4">
                      <FormLabel>Current Password</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="••••••••" disabled={updateMutation.isPending} data-testid="input-current-password" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="newPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>New Password (optional)</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="••••••••" disabled={updateMutation.isPending} data-testid="input-new-password" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex gap-2 pt-2">
                <Button type="submit" disabled={updateMutation.isPending} data-testid="button-save-profile">
                  {updateMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </Button>

                <Button
                  type="button"
                  variant="destructive"
                  onClick={handleLogout}
                  disabled={updateMutation.isPending}
                  data-testid="button-logout"
                >
                  Logout
                </Button>
              </div>
            </form>
          </Form>
        </Card>

        <Card className="p-4 bg-muted/50">
          <p className="text-sm text-muted-foreground">
            <strong>Security Tip:</strong> You must enter your current password to make any changes to your profile, including updating your email or password.
          </p>
        </Card>
      </div>
    </AdminLayout>
  );
}
