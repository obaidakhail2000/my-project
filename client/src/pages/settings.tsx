import { useState, useEffect } from "react";
import { useSettings, useUpdateSettings } from "@/hooks/use-settings";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Save, Link2, Store, Info, QrCode, Sparkles, Shield } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Settings() {
  const { data: settings, isLoading } = useSettings();
  const updateSettings = useUpdateSettings();
  const { toast } = useToast();

  const [googleUrl, setGoogleUrl] = useState("");
  const [restaurantName, setRestaurantName] = useState("");

  useEffect(() => {
    if (settings) {
      setGoogleUrl(settings.googleReviewUrl || "");
      setRestaurantName((settings as any).restaurantName || "");
    }
  }, [settings]);

  const handleSave = async () => {
    try {
      await updateSettings.mutateAsync({ googleReviewUrl: googleUrl, restaurantName });
      toast({ title: "Settings saved successfully!" });
    } catch (e: any) {
      toast({ title: "Error saving settings", description: e.message, variant: "destructive" });
    }
  };

  if (isLoading) {
    return (
      <div className="p-8 max-w-4xl mx-auto space-y-6">
        <Skeleton className="h-10 w-48 mb-8" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl lg:text-3xl font-display font-bold text-foreground">Platform Settings</h1>
        <p className="text-muted-foreground mt-0.5 text-sm">Configure your review routing and restaurant information.</p>
      </div>

      {/* Platform info */}
      <Card className="border-0 bg-gradient-to-br from-primary/5 to-accent/5 shadow-sm">
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <Info className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-1">Meta Automation Menu — How it works</h3>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li className="flex items-center gap-2"><QrCode className="w-3.5 h-3.5 text-primary shrink-0" /> Customers scan your table QR codes to leave a review</li>
                <li className="flex items-center gap-2"><Shield className="w-3.5 h-3.5 text-primary shrink-0" /> 4-5 star reviews redirect to your Google page for public visibility</li>
                <li className="flex items-center gap-2"><Sparkles className="w-3.5 h-3.5 text-primary shrink-0" /> AI auto-generates professional replies for every review</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-soft">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl font-display">
            <Store className="text-primary w-5 h-5" />
            Restaurant Information
          </CardTitle>
          <CardDescription>
            Your restaurant name appears on the review page and customer communications.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">Restaurant Name</label>
            <Input
              data-testid="input-restaurant-name"
              value={restaurantName}
              onChange={(e) => setRestaurantName(e.target.value)}
              placeholder="e.g. Bella Vista Restaurant"
              className="h-11 rounded-xl border-border/60 bg-muted/30 focus-visible:ring-primary/20"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-soft">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl font-display">
            <Link2 className="text-primary w-5 h-5" />
            Google Review Redirection
          </CardTitle>
          <CardDescription>
            When a customer rates you 4 or 5 stars, they'll be prompted to leave a public review on Google.
            Paste your Google Business review link here.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">Google Place Review URL</label>
            <Input
              data-testid="input-google-url"
              value={googleUrl}
              onChange={(e) => setGoogleUrl(e.target.value)}
              placeholder="https://g.page/r/YOUR_PLACE_ID/review"
              className="h-11 rounded-xl border-border/60 bg-muted/30 focus-visible:ring-primary/20"
            />
            <p className="text-xs text-muted-foreground">
              Find this link in Google Business Profile → Get more reviews → Share review form.
            </p>
          </div>

          <Button
            data-testid="button-save-settings"
            onClick={handleSave}
            disabled={updateSettings.isPending}
            className="rounded-xl h-11 px-8 shadow-md shadow-primary/20"
          >
            {updateSettings.isPending ? "Saving..." : "Save Settings"}
            {!updateSettings.isPending && <Save className="w-4 h-4 ml-2" />}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
