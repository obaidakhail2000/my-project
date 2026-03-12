import { useState, useEffect } from "react";
import { useSettings, useUpdateSettings } from "@/hooks/use-settings";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Save, Link2, Store, Info, QrCode, Sparkles, Shield, Copy, Check } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Settings() {
  const { data: settings, isLoading } = useSettings();
  const { data: user } = useAuth();
  const updateSettings = useUpdateSettings();
  const { toast } = useToast();
  const [googleUrl, setGoogleUrl] = useState("");
  const [restaurantName, setRestaurantName] = useState("");
  const [copied, setCopied] = useState(false);

  const restaurantId = user?.restaurantId || user?.id || "";
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const reviewBaseUrl = `${origin}/r/${restaurantId}`;

  useEffect(() => {
    if (settings) {
      setGoogleUrl(settings.googleReviewUrl || "");
      setRestaurantName(settings.restaurantName || "");
    }
  }, [settings]);

  const handleSave = async () => {
    try {
      await updateSettings.mutateAsync({ googleReviewUrl: googleUrl, restaurantName });
      toast({ title: "Settings saved!" });
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(reviewBaseUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({ title: "Review URL copied!" });
    } catch {
      toast({ title: "Failed to copy", variant: "destructive" });
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 lg:p-8 max-w-4xl mx-auto space-y-5">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48 rounded-2xl" />
        <Skeleton className="h-48 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto space-y-5 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl lg:text-3xl font-display font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground mt-0.5 text-sm">Configure your restaurant profile and review routing.</p>
      </div>

      {/* How it works info */}
      <Card className="border-0 bg-gradient-to-br from-primary/5 to-accent/5 shadow-sm">
        <CardContent className="p-5">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div className="space-y-1.5">
              <p className="font-semibold text-foreground text-sm">Your Review URL</p>
              <div className="flex items-center gap-2 bg-white rounded-xl px-3 py-2 border border-border/50">
                <code className="text-xs text-primary/80 break-all flex-1">{reviewBaseUrl}/[table-id]</code>
                <button onClick={handleCopy} className="shrink-0 text-muted-foreground hover:text-foreground transition-colors">
                  {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              <ul className="space-y-1 text-xs text-muted-foreground">
                <li className="flex items-center gap-2"><QrCode className="w-3.5 h-3.5 text-primary shrink-0" /> Each table QR code points to this URL with its table ID</li>
                <li className="flex items-center gap-2"><Shield className="w-3.5 h-3.5 text-primary shrink-0" /> 4-5 stars → redirected to your Google review page</li>
                <li className="flex items-center gap-2"><Sparkles className="w-3.5 h-3.5 text-primary shrink-0" /> 1-3 stars → stored privately with AI reply suggestions</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Restaurant info */}
      <Card className="border-0 shadow-soft">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg font-display">
            <Store className="text-primary w-5 h-5" /> Restaurant Information
          </CardTitle>
          <CardDescription>This name appears on the customer review page.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">Restaurant Name</label>
            <Input
              data-testid="input-restaurant-name"
              value={restaurantName}
              onChange={e => setRestaurantName(e.target.value)}
              placeholder="e.g. Bella Vista Restaurant"
              className="h-11 rounded-xl border-border/60 bg-muted/30 focus-visible:ring-primary/20"
            />
          </div>
        </CardContent>
      </Card>

      {/* Google review URL */}
      <Card className="border-0 shadow-soft">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg font-display">
            <Link2 className="text-primary w-5 h-5" /> Google Review Redirection
          </CardTitle>
          <CardDescription>
            Customers who rate 4 or 5 stars will be prompted to leave a public Google review.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">Google Place Review URL</label>
            <Input
              data-testid="input-google-url"
              value={googleUrl}
              onChange={e => setGoogleUrl(e.target.value)}
              placeholder="https://g.page/r/YOUR_PLACE_ID/review"
              className="h-11 rounded-xl border-border/60 bg-muted/30 focus-visible:ring-primary/20"
            />
            <p className="text-xs text-muted-foreground">
              Find this in Google Business Profile → Get more reviews → Share review form.
            </p>
          </div>

          <Button
            data-testid="button-save-settings"
            onClick={handleSave}
            disabled={updateSettings.isPending}
            className="rounded-xl h-11 px-8 shadow-md shadow-primary/20 gap-2"
          >
            {updateSettings.isPending ? "Saving..." : <><Save className="w-4 h-4" /> Save Settings</>}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
