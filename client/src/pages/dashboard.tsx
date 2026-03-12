import { useDashboard } from "@/hooks/use-dashboard";
import { Link } from "wouter";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  MessageSquare, Users, Send, Star, ArrowUpRight, CheckCircle2,
  AlertCircle, Lightbulb, QrCode, BarChart2, Zap, TrendingUp, Shield
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";

function StatCard({
  title, value, icon: Icon, href, sub, accent
}: {
  title: string; value: string | number; icon: any; href: string; sub?: string; accent?: string;
}) {
  return (
    <Link href={href}>
      <Card className="hover-elevate cursor-pointer border-0 shadow-soft bg-white group" data-testid={`card-stat-${title.toLowerCase().replace(/\s+/g, '-')}`}>
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 flex-1 min-w-0">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{title}</p>
              <p className="text-3xl font-display font-bold text-foreground">{value}</p>
              {sub && (
                <p className="text-xs text-muted-foreground">{sub}</p>
              )}
            </div>
            <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${accent || "bg-primary/10"} group-hover:scale-110 transition-transform`}>
              <Icon className={`w-5 h-5 ${accent ? "text-white" : "text-primary"}`} />
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function IntroSection() {
  const features = [
    {
      icon: QrCode,
      title: "QR Code Collection",
      desc: "Each table has a unique QR code. Customers scan it and leave feedback in seconds — no app needed.",
      color: "bg-violet-500",
    },
    {
      icon: BarChart2,
      title: "Real-Time Analytics",
      desc: "Every review appears instantly in your dashboard with keyword insights and rating trends.",
      color: "bg-blue-500",
    },
    {
      icon: Zap,
      title: "Smart AI Replies",
      desc: "The system auto-generates professional replies to every review using built-in sentiment detection.",
      color: "bg-amber-500",
    },
    {
      icon: Shield,
      title: "Reputation Guard",
      desc: "4 and 5-star customers are redirected to Google for public reviews. Lower ratings stay private.",
      color: "bg-emerald-500",
    },
  ];

  return (
    <Card className="border-0 shadow-soft bg-gradient-to-br from-[#3b0764]/5 to-[#1e3a8a]/5 overflow-hidden">
      <CardContent className="p-6 md:p-8">
        <div className="max-w-2xl mb-6">
          <h2 className="text-2xl font-display font-bold text-foreground mb-2">How Meta Automation Menu Works</h2>
          <p className="text-muted-foreground leading-relaxed">
            A complete QR-powered reputation system that helps your restaurant collect feedback, respond to customers, and grow your online presence — all from one dashboard.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {features.map(({ icon: Icon, title, desc, color }) => (
            <div key={title} className="flex items-start gap-4 bg-white/70 rounded-2xl p-4 border border-white/80">
              <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center shrink-0 shadow-sm`}>
                <Icon className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-semibold text-foreground text-sm mb-1">{title}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const { data, isLoading } = useDashboard();
  const { data: user } = useAuth();

  if (isLoading) {
    return (
      <div className="p-8 space-y-6 max-w-7xl mx-auto">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-28 rounded-2xl" />)}
        </div>
        <Skeleton className="h-48 rounded-2xl" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-8 flex items-center justify-center h-full">
        <div className="text-center space-y-4">
          <AlertCircle className="w-12 h-12 text-destructive mx-auto" />
          <h2 className="text-xl font-semibold">Failed to load dashboard</h2>
        </div>
      </div>
    );
  }

  const positiveReviews = data.ratingDistribution?.filter(r => r.rating >= 4).reduce((s, r) => s + r.count, 0) || 0;

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl lg:text-3xl font-display font-bold text-foreground">
          Welcome back{user?.username ? `, ${user.username}` : ""}
        </h1>
        <p className="text-muted-foreground mt-0.5">Here's your restaurant reputation overview.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Reviews"
          value={data.stats.totalReviews}
          icon={MessageSquare}
          href="/reviews"
          sub="All time"
        />
        <StatCard
          title="Avg Rating"
          value={`${data.stats.averageRating.toFixed(1)} ★`}
          icon={Star}
          href="/analytics"
          sub="Star average"
        />
        <StatCard
          title="Reputation"
          value={`${data.stats.reputationScore.toFixed(1)} / 5`}
          icon={TrendingUp}
          href="/analytics"
          sub="Overall score"
        />
        <StatCard
          title="Positive Rate"
          value={`${data.stats.positiveRatio}%`}
          icon={CheckCircle2}
          href="/analytics"
          sub="4+ star reviews"
        />
      </div>

      {/* Intro */}
      <IntroSection />

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-0 shadow-soft">
          <CardHeader className="pb-2">
            <CardTitle className="font-display text-xl">Rating Trends</CardTitle>
            <p className="text-sm text-muted-foreground">Review activity across the week</p>
          </CardHeader>
          <CardContent>
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.trends}>
                  <defs>
                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#888', fontSize: 12 }} dy={8} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#888', fontSize: 12 }} dx={-8} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 40px -10px rgba(0,0,0,0.12)', fontSize: '13px' }}
                    formatter={(val: any) => [val, 'Reviews']}
                  />
                  <Area type="monotone" dataKey="count" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-soft bg-gradient-to-br from-[#7e22ce] to-[#3b82f6] text-white overflow-hidden relative">
          <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
          <CardHeader className="pb-2">
            <CardTitle className="font-display text-lg text-white">Reputation Score</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center py-6">
            <div className="relative w-40 h-40 rounded-full border-[6px] border-white/25 flex flex-col items-center justify-center mb-4 shadow-inner">
              <span className="text-5xl font-display font-black">{data.stats.reputationScore.toFixed(1)}</span>
              <span className="text-white/70 text-sm font-medium">out of 5</span>
            </div>
            <div className="flex items-center gap-1 text-yellow-300 mb-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className={`w-4 h-4 ${i < Math.round(data.stats.averageRating) ? "fill-current" : "opacity-30"}`} />
              ))}
            </div>
            <p className="text-white/80 text-sm text-center font-medium">
              {positiveReviews} positive reviews
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-0 shadow-soft">
          <CardHeader className="pb-3">
            <CardTitle className="font-display text-xl">Keyword Insights</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-5">
              <div>
                <h4 className="text-xs font-bold text-emerald-600 mb-2.5 flex items-center gap-1.5 uppercase tracking-wider">
                  <CheckCircle2 className="w-3.5 h-3.5" /> What customers love
                </h4>
                <div className="flex flex-wrap gap-2">
                  {data.keywordInsights.positive.length === 0 ? (
                    <p className="text-sm text-muted-foreground italic">Not enough data yet.</p>
                  ) : data.keywordInsights.positive.map(k => (
                    <span key={k.keyword} className="px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-semibold border border-emerald-100">
                      {k.keyword} <span className="opacity-60 ml-0.5">×{k.count}</span>
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-xs font-bold text-rose-600 mb-2.5 flex items-center gap-1.5 uppercase tracking-wider">
                  <AlertCircle className="w-3.5 h-3.5" /> Areas for improvement
                </h4>
                <div className="flex flex-wrap gap-2">
                  {data.keywordInsights.negative.length === 0 ? (
                    <p className="text-sm text-muted-foreground italic">No issues detected — great job!</p>
                  ) : data.keywordInsights.negative.map(k => (
                    <span key={k.keyword} className="px-3 py-1.5 bg-rose-50 text-rose-700 rounded-lg text-xs font-semibold border border-rose-100">
                      {k.keyword} <span className="opacity-60 ml-0.5">×{k.count}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-soft">
          <CardHeader className="pb-3">
            <CardTitle className="font-display text-xl flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-amber-500" /> Improvement Suggestions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {data.suggestions.map((sugg, i) => (
                <li key={i} className="flex items-start gap-3 bg-muted/50 p-3.5 rounded-xl">
                  <div className="bg-amber-400/20 w-6 h-6 rounded-full flex items-center justify-center text-amber-600 font-bold text-xs mr-1 shrink-0 mt-0.5">
                    {i + 1}
                  </div>
                  <p className="text-sm text-foreground leading-relaxed">{sugg}</p>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
