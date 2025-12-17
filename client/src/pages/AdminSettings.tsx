import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { AdminLayout } from "@/components/AdminLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { AlertCircle, Check, Plus, Trash2, CheckCircle, XCircle, Loader } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface ApiSetting {
  id: number;
  provider: string;
  apiKey: string;
  isActive: boolean;
}

function ApiTestResult({
  setting,
  onTest,
  isPending,
  testResult,
}: {
  setting: ApiSetting;
  onTest: () => void;
  isPending: boolean;
  testResult?: { success: boolean; message: string };
}) {
  return (
    <div className="space-y-2">
      <Button
        onClick={onTest}
        disabled={isPending}
        variant="outline"
        className="w-full"
        data-testid={`button-test-${setting.provider}`}
      >
        {isPending ? (
          <>
            <Loader className="w-4 h-4 mr-2 animate-spin" />
            Testing...
          </>
        ) : (
          <>
            <Check className="w-4 h-4 mr-2" />
            Test API Key
          </>
        )}
      </Button>
      {testResult && (
        <div className={`p-3 rounded-lg flex gap-2 ${testResult.success ? "bg-green-50 dark:bg-green-950" : "bg-red-50 dark:bg-red-950"}`}>
          {testResult.success ? (
            <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0" />
          ) : (
            <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0" />
          )}
          <div className={`text-sm ${testResult.success ? "text-green-700 dark:text-green-300" : "text-red-700 dark:text-red-300"}`}>
            {testResult.message}
          </div>
        </div>
      )}
    </div>
  );
}

function ProviderForm({
  provider,
  onSubmit,
  isLoading,
}: {
  provider: string;
  onSubmit: (apiKey: string) => void;
  isLoading: boolean;
}) {
  const [apiKey, setApiKey] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (apiKey.trim()) {
      onSubmit(apiKey);
      setApiKey("");
    }
  };

  const placeholder = provider === "azure" ? "Enter API Key (format: endpoint|key)" : "Enter API Key";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        type="password"
        placeholder={placeholder}
        value={apiKey}
        onChange={(e) => setApiKey(e.target.value)}
        disabled={isLoading}
        data-testid={`input-apikey-${provider}`}
      />
      <Button type="submit" disabled={isLoading || !apiKey.trim()} className="w-full" data-testid={`button-save-${provider}`}>
        <Plus className="w-4 h-4 mr-2" />
        Save API Key
      </Button>
    </form>
  );
}

export default function AdminSettings() {
  const { toast } = useToast();
  const [location] = useLocation();
  const [activeTab, setActiveTab] = useState("google");
  const [siteName, setSiteName] = useState("");
  const [siteDescription, setSiteDescription] = useState("");
  const [footerText, setFooterText] = useState("");
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);

  const { data: settings = [], isLoading: settingsLoading, error: settingsError } = useQuery({
    queryKey: ["/api/settings"],
    queryFn: async () => {
      try {
        const res = await fetch("/api/settings");
        if (!res.ok) throw new Error("Failed to fetch settings");
        return res.json();
      } catch (err) {
        console.error("Settings fetch error:", err);
        return [];
      }
    },
  });

  const { data: siteSettings, isLoading: siteLoading } = useQuery({
    queryKey: ["/api/site-settings"],
    queryFn: async () => {
      try {
        const res = await fetch("/api/site-settings");
        if (!res.ok) throw new Error("Failed to fetch site settings");
        return res.json();
      } catch (err) {
        console.error("Site settings fetch error:", err);
        return { siteName: "MagicGallery", footerText: "© 2024 MagicGallery" };
      }
    },
  });

  useEffect(() => {
    if (siteSettings) {
      setSiteName(siteSettings.siteName ?? "");
      setSiteDescription(siteSettings.siteDescription ?? "");
      setFooterText(siteSettings.footerText ?? "");
    }
  }, [siteSettings?.siteName, siteSettings?.siteDescription, siteSettings?.footerText]);

  const providers = [
    { id: "google", name: "Google Vision API", url: "https://console.cloud.google.com" },
    { id: "clarifai", name: "Clarifai Community", url: "https://clarifai.com" },
    { id: "azure", name: "Azure AI Vision", url: "https://portal.azure.com" },
  ];

  const getSettingForProvider = (provider: string) => settings.find((s: ApiSetting) => s.provider === provider);

  const createMutation = useMutation({
    mutationFn: async (data: { provider: string; apiKey: string }) => {
      return apiRequest("POST", "/api/settings", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      toast({ title: "Success", description: "API credentials saved" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to save API credentials", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: { id: number; apiKey: string }) => {
      return apiRequest("PUT", `/api/settings/${data.id}`, { apiKey: data.apiKey });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      toast({ title: "Success", description: "API credentials updated" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update API credentials", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("DELETE", `/api/settings/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      toast({ title: "Success", description: "API credentials deleted" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete API credentials", variant: "destructive" });
    },
  });

  const activateMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("POST", `/api/settings/${id}/activate`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      toast({ title: "Success", description: "Provider activated" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to activate provider", variant: "destructive" });
    },
  });

  const testMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/settings/${id}/test`, { method: "POST" });
      return res.json();
    },
  });

  const updateSiteSettingsMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("PUT", "/api/site-settings", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/site-settings"] });
      toast({ title: "Success", description: "Settings updated" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update settings", variant: "destructive" });
    },
  });

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setLogoPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveLogo = async () => {
    if (!logoFile) return;
    const formData = new FormData();
    formData.append("logo", logoFile);
    try {
      const response = await fetch("/api/site-settings/logo", { method: "POST", body: formData });
      if (response.ok) {
        queryClient.invalidateQueries({ queryKey: ["/api/site-settings"] });
        toast({ title: "Success", description: "Logo uploaded successfully" });
        setLogoFile(null);
        setLogoPreview(null);
      } else {
        toast({ title: "Error", description: "Failed to upload logo", variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to upload logo", variant: "destructive" });
    }
  };

  const isSectionAPI = location === "/admin/settings/api" || location === "/admin/settings";
  const isSectionLogo = location === "/admin/settings/logo";
  const isSectionFooter = location === "/admin/settings/footer";

  return (
    <AdminLayout>
      <div className="p-8 max-w-4xl space-y-6">

        {/* API Settings Section */}
        {isSectionAPI && (
          <>
            <div>
              <h1 className="text-3xl font-bold mb-2">API Settings</h1>
              <p className="text-muted-foreground">Configure image analysis providers</p>
            </div>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                {providers.map((p) => (
                  <TabsTrigger key={p.id} value={p.id}>{p.name}</TabsTrigger>
                ))}
              </TabsList>
              {providers.map((provider) => {
                const setting = getSettingForProvider(provider.id);
                return (
                  <TabsContent key={provider.id} value={provider.id}>
                    <Card>
                      <CardHeader>
                        <CardTitle>{provider.name}</CardTitle>
                        <CardDescription>
                          Get your API key from{" "}
                          <a href={provider.url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                            {provider.url}
                          </a>
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {setting ? (
                          <div className="space-y-4">
                            <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                              <div className="flex items-center gap-2">
                                {setting.isActive && (
                                  <div className="flex items-center gap-2 text-green-600">
                                    <Check className="w-4 h-4" />
                                    <span className="text-sm font-medium">Active</span>
                                  </div>
                                )}
                                <code className="text-xs bg-background p-1 rounded">{setting.apiKey.substring(0, 20)}...</code>
                              </div>
                              <Button variant="ghost" size="sm" onClick={() => deleteMutation.mutate(setting.id)} disabled={deleteMutation.isPending}>
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                            <ApiTestResult setting={setting} onTest={() => testMutation.mutate(setting.id)} isPending={testMutation.isPending} testResult={testMutation.data} />
                            {!setting.isActive && (
                              <Button onClick={() => activateMutation.mutate(setting.id)} disabled={activateMutation.isPending} className="w-full">
                                Activate This Provider
                              </Button>
                            )}
                          </div>
                        ) : (
                          <ProviderForm provider={provider.id} onSubmit={(apiKey) => createMutation.mutate({ provider: provider.id, apiKey })} isLoading={createMutation.isPending} />
                        )}
                      </CardContent>
                    </Card>
                  </TabsContent>
                );
              })}
            </Tabs>
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>Only one provider can be active at a time.</AlertDescription>
            </Alert>
          </>
        )}

        {/* Logo & Header Section */}
        {isSectionLogo && (
          <>
            <div>
              <h1 className="text-3xl font-bold mb-2">Logo & Header</h1>
              <p className="text-muted-foreground">Manage your site branding</p>
            </div>
            <Card>
              <CardHeader><CardTitle>Logo Upload</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                {siteSettings?.logoFilename && <img src={`/uploads/${siteSettings.logoFilename}`} alt="Logo" className="h-20 object-contain" />}
                <input type="file" accept="image/*" onChange={handleLogoUpload} className="block w-full border border-input rounded-md p-2" />
                {logoPreview && <img src={logoPreview} alt="Preview" className="h-20 object-contain" />}
                {logoFile && <Button onClick={handleSaveLogo} className="bg-[hsl(var(--sweet-green))] hover:bg-[hsl(var(--sweet-green)/0.9)] text-white">Save Logo</Button>}
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Site Information</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Site Name</label>
                  <div className="flex gap-2">
                    <Input
                      value={siteName}
                      onChange={(e) => setSiteName(e.target.value)}
                      placeholder="Site Name"
                      className="flex-1"
                      data-testid="input-site-name"
                    />
                    {siteName && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSiteName("")}
                        className="px-3"
                        data-testid="button-clear-site-name"
                      >
                        Clear
                      </Button>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Description</label>
                  <div className="flex gap-2">
                    <Textarea
                      value={siteDescription}
                      onChange={(e) => setSiteDescription(e.target.value)}
                      placeholder="Description"
                      rows={3}
                      className="flex-1"
                      data-testid="textarea-site-description"
                    />
                    {siteDescription && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSiteDescription("")}
                        className="h-auto"
                        data-testid="button-clear-site-description"
                      >
                        Clear
                      </Button>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() => updateSiteSettingsMutation.mutate({ siteName, siteDescription })}
                    className="bg-[hsl(var(--sweet-green))] hover:bg-[hsl(var(--sweet-green)/0.9)] text-white flex-1"
                    data-testid="button-save-site-info"
                  >
                    Save
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSiteName(siteSettings?.siteName ?? "");
                      setSiteDescription(siteSettings?.siteDescription ?? "");
                    }}
                    data-testid="button-reset-site-info"
                  >
                    Reset
                  </Button>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {/* Footer Section */}
        {isSectionFooter && (
          <>
            <div>
              <h1 className="text-3xl font-bold mb-2">Footer</h1>
              <p className="text-muted-foreground">Customize your footer content</p>
            </div>
            <Card>
              <CardHeader><CardTitle>Footer Text</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Footer Content</label>
                  <div className="flex gap-2">
                    <Textarea
                      value={footerText}
                      onChange={(e) => setFooterText(e.target.value)}
                      placeholder="© 2024 MagicGallery"
                      rows={4}
                      className="flex-1"
                      data-testid="textarea-footer-text"
                    />
                    {footerText && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setFooterText("")}
                        className="h-auto"
                        data-testid="button-clear-footer"
                      >
                        Clear
                      </Button>
                    )}
                  </div>
                </div>
                <div className="bg-muted p-4 rounded-md">
                  <h3 className="font-medium mb-2">Preview</h3>
                  <div className="text-sm text-muted-foreground border-t pt-2">{footerText}</div>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() => updateSiteSettingsMutation.mutate({ footerText })}
                    className="bg-[hsl(var(--sweet-green))] hover:bg-[hsl(var(--sweet-green)/0.9)] text-white flex-1"
                    data-testid="button-save-footer"
                  >
                    Save
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setFooterText(siteSettings?.footerText ?? "")}
                    data-testid="button-reset-footer"
                  >
                    Reset
                  </Button>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
