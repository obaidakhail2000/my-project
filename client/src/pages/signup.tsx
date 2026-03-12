import { useState } from "react";
import { useSignup } from "@/hooks/use-auth";
import { useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Star, UserPlus, Check } from "lucide-react";

export default function Signup() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const signup = useSignup();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      toast({ title: "Passwords don't match", variant: "destructive" });
      return;
    }
    if (password.length < 6) {
      toast({ title: "Password must be at least 6 characters", variant: "destructive" });
      return;
    }
    try {
      await signup.mutateAsync({ username, password });
      setLocation("/dashboard");
    } catch (err: any) {
      toast({ title: "Signup failed", description: err.message, variant: "destructive" });
    }
  };

  const features = [
    "QR code review collection system",
    "Automated reputation management",
    "AI-powered reply suggestions",
    "Google review redirection",
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#3b0764] via-[#4c0882] to-[#1e3a8a] flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        <div className="text-left hidden lg:block">
          <div className="inline-flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center">
              <Star className="w-6 h-6 text-yellow-400 fill-current" />
            </div>
            <span className="text-white font-bold text-xl">Meta Automation Menu</span>
          </div>
          <h1 className="text-4xl font-bold text-white leading-tight mb-4">
            Manage your restaurant's reputation
            <span className="block text-purple-300">smarter & faster</span>
          </h1>
          <p className="text-white/60 text-lg mb-8 leading-relaxed">
            Collect reviews via QR codes, manage feedback from a powerful dashboard, and let AI handle customer replies.
          </p>
          <ul className="space-y-3">
            {features.map((f) => (
              <li key={f} className="flex items-center gap-3 text-white/80">
                <div className="w-6 h-6 rounded-full bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                {f}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className="lg:hidden text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 mb-3">
              <Star className="w-7 h-7 text-yellow-400 fill-current" />
            </div>
            <h1 className="text-2xl font-bold text-white">Meta Automation Menu</h1>
          </div>

          <div className="bg-white/10 backdrop-blur-xl rounded-3xl border border-white/20 shadow-2xl p-8">
            <h2 className="text-xl font-bold text-white mb-1">Create your account</h2>
            <p className="text-white/60 text-sm mb-6">Start managing your reviews today</p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="username" className="text-white/80 text-sm font-medium">Username</Label>
                <Input
                  id="username"
                  data-testid="input-username"
                  type="text"
                  placeholder="Choose a username"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  required
                  minLength={3}
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/40 h-11 rounded-xl focus-visible:ring-white/30"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-white/80 text-sm font-medium">Password</Label>
                <Input
                  id="password"
                  data-testid="input-password"
                  type="password"
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/40 h-11 rounded-xl focus-visible:ring-white/30"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirm" className="text-white/80 text-sm font-medium">Confirm Password</Label>
                <Input
                  id="confirm"
                  data-testid="input-confirm-password"
                  type="password"
                  placeholder="Repeat password"
                  value={confirm}
                  onChange={e => setConfirm(e.target.value)}
                  required
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/40 h-11 rounded-xl focus-visible:ring-white/30"
                />
              </div>

              <Button
                data-testid="button-signup"
                type="submit"
                disabled={signup.isPending}
                className="w-full h-11 rounded-xl bg-white text-purple-900 font-semibold hover:bg-white/90 shadow-lg"
              >
                {signup.isPending ? "Creating account..." : (
                  <>Create Account <UserPlus className="w-4 h-4 ml-2" /></>
                )}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-white/60 text-sm">
                Already have an account?{" "}
                <Link href="/login" className="text-white font-semibold hover:underline underline-offset-4">
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
