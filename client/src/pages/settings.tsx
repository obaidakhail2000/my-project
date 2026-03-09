import { useState, useEffect } from "react";
import { useSettings, useUpdateSettings } from "@/hooks/use-settings";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Save, Link2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Settings() {
  const { data: settings, isLoading } = useSettings();
  const updateSettings = useUpdateSettings();
  const { toast } = useToast();
  
  const [googleUrl, setGoogleUrl] = useState("");

  useEffect(() => {
    if (settings) {
      setGoogleUrl(settings.googleReviewUrl || "");
    }
  }, [settings]);

  const handleSave = async () => {
    try {
      await updateSettings.mutateAsync({ googleReviewUrl: googleUrl });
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
    <div className="p-8 max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Platform Settings</h1>
        <p className="text-muted-foreground mt-1">Configure your review routing and integrations.</p>
      </div>

      <Card className="border-0 shadow-soft">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl font-display">
            <Link2 className="text-primary w-5 h-5" /> 
            Google Review Redirection
          </CardTitle>
          <CardDescription className="text-[15px]">
            When a customer rates you 4 or 5 stars, they will be prompted to leave a public review. Enter your Google Business review link here.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">Google Place Review URL</label>
            <Input 
              value={googleUrl} 
              onChange={(e) => setGoogleUrl(e.target.value)}
              placeholder="https://g.page/r/YOUR_ID/review" 
              className="h-12 rounded-xl border-border/60 bg-muted/30 focus-visible:ring-primary/20"
            />
            <p className="text-xs text-muted-foreground">
              You can find this link in your Google Business Profile manager under "Ask for reviews".
            </p>
          </div>
          
          <Button 
            onClick={handleSave} 
            disabled={updateSettings.isPending}
            className="rounded-xl h-11 px-8 bg-primary hover:bg-primary/90 text-white shadow-md shadow-primary/20"
          >
            {updateSettings.isPending ? "Saving..." : "Save Settings"}
            {!updateSettings.isPending && <Save className="w-4 h-4 ml-2" />}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
