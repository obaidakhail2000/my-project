import { useDashboard } from "@/hooks/use-dashboard";
import { Link } from "wouter";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  MessageSquare, Star, TrendingUp, CheckCircle2, AlertCircle,
  Lightbulb, QrCode, BarChart2, Zap, Shield, ArrowRight
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";

function StatCard({ title, value, icon: Icon, href, sub, colorClass }: {
  title: string; value: string | number; icon: any; href: string; sub?: string; colorClass?: string;
}) {
  return (
    <Link href={href}>
      <Card
        className="hover:shadow-md transition-shadow cursor-pointer border-0 shadow-soft bg-white group"
        data-testid={`card-stat-${title.toLowerCase().replace(/\s+/g, '-')}`}
      >
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 flex-1 min-w-0">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{title}</p>
              <p className="text-3xl font-display font-bold text-foreground leading-none">{value}</p>
              {sub && <p className="text-xs text-muted-foreground pt-0.5">{sub}</p>}
            </div>
            <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform ${colorClass || "bg-primary/10"}`}>
              <Icon className="w-5 h-5 text-primary" />
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export default function Dashboard() {
  const { data, isLoading } = useDashboard();
  const { data: user } = useAuth();

  if (isLoading) {
    return (
      <div className="p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-28 rounded-2xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="lg:col-span-2 h-72 rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!data) return null;

  const positiveCount = data.ratingDistribution?.filter(r => r.rating >= 4).reduce((s, r) => s + r.count, 0) || 0;

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div>
        <h1 className="text-2xl lg:text-3xl font-display font-bold text-foreground">
          Welcome back{user?.username ? `, ${user.username}` : ""}
        </h1>
        <p className="text-muted-foreground mt-0.5 text-sm">Here's your restaurant reputation overview.</p>
      </div>

      {/* Quick setup banner if no reviews */}
      {data.stats.totalReviews === 0 && (
        <Card className="border-0 bg-gradient-to-r from-primary to-accent text-white overflow-hidden">
          <CardContent className="p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="flex-1">
              <p className="font-bold text-base mb-0.5">Get started — add your first table!</p>
              <p className="text-white/80 text-sm">Create tables and generate QR codes. Customers scan to leave reviews.</p>
            </div>
            <Link href="/dashboard/tables">
              <Button variant="secondary" className="rounded-xl shrink-0 gap-2 bg-white text-primary hover:bg-white/90">
                <QrCode className="w-4 h-4" /> Add Tables <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Reviews"
          value={data.stats.totalReviews}
          icon={MessageSquare}
          href="/dashboard/reviews"
          sub="All time"
        />
        <StatCard
          title="Avg Rating"
          value={`${data.stats.averageRating.toFixed(1)} ★`}
          icon={Star}
          href="/dashboard/analytics"
          sub="Star average"
          colorClass="bg-yellow-50"
        />
        <StatCard
          title="Reputation"
          value={`${data.stats.reputationScore.toFixed(1)} / 5`}
          icon={TrendingUp}
          href="/dashboard/analytics"
          sub="Overall score"
          colorClass="bg-emerald-50"
        />
        <StatCard
          title="Positive Rate"
          value={`${data.stats.positiveRatio}%`}
          icon={CheckCircle2}
          href="/dashboard/analytics"
          sub="4+ star reviews"
          colorClass="bg-blue-50"
        />
      </div>

      {/* How it works */}
      <Card className="border-0 shadow-soft bg-gradient-to-br from-primary/3 to-accent/3">
        <CardContent className="p-5 md:p-6">
          <h2 className="text-lg font-display font-bold text-foreground mb-4">How Meta Automation Menu Works</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { icon: QrCode, title: "QR Collection", desc: "Customers scan a table QR code to leave a review.", color: "bg-violet-500" },
              { icon: Shield, title: "Smart Routing", desc: "4-5 stars → Google. 1-3 stars → private feedback.", color: "bg-emerald-500" },
              { icon: Zap, title: "AI Replies", desc: "Auto-generated professional replies for every review.", color: "bg-amber-500" },
              { icon: BarChart2, title: "Analytics", desc: "Track ratings, trends, and keyword insights.", color: "bg-blue-500" },
            ].map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="flex items-start gap-3 bg-white/70 rounded-xl p-3.5 border border-white/80">
                <div className={`w-9 h-9 rounded-xl ${color} flex items-center justify-center shrink-0`}>
                  <Icon className="w-4.5 h-4.5 text-white" />
                </div>
                <div>
                  <p className="font-semibold text-foreground text-sm mb-0.5">{title}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2 border-0 shadow-soft">
          <CardHeader className="pb-2">
            <CardTitle className="font-display text-lg">Weekly Review Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.trends}>
                  <defs>
                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#888', fontSize: 12 }} dy={8} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#888', fontSize: 12 }} dx={-8} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 30px -8px rgba(0,0,0,0.15)', fontSize: '12px' }}
                    formatter={(v: any) => [v, 'Reviews']}
                  />
                  <Area type="monotone" dataKey="count" stroke="hsl(var(--primary))" strokeWidth={2.5} fillOpacity={1} fill="url(#colorCount)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-soft bg-gradient-to-br from-[#7e22ce] to-[#3b82f6] text-white overflow-hidden relative">
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
          <CardHeader className="pb-2">
            <CardTitle className="font-display text-base text-white">Reputation Score</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center pb-6">
            <div className="w-32 h-32 rounded-full border-[5px] border-white/25 flex flex-col items-center justify-center mb-3 shadow-inner">
              <span className="text-4xl font-display font-black">{data.stats.reputationScore.toFixed(1)}</span>
              <span className="text-white/70 text-xs font-medium">out of 5</span>
            </div>
            <div className="flex gap-0.5 text-yellow-300 mb-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className={`w-4 h-4 ${i < Math.round(data.stats.averageRating) ? "fill-current" : "opacity-30"}`} />
              ))}
            </div>
            <p className="text-white/80 text-sm font-medium">{positiveCount} positive reviews</p>
          </CardContent>
        </Card>
      </div>

      {/* Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="border-0 shadow-soft">
          <CardHeader className="pb-3">
            <CardTitle className="font-display text-lg">Keyword Insights</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="text-xs font-bold text-emerald-600 mb-2.5 flex items-center gap-1.5 uppercase tracking-wider">
                <CheckCircle2 className="w-3.5 h-3.5" /> What customers love
              </h4>
              <div className="flex flex-wrap gap-2">
                {data.keywordInsights.positive.length === 0 ? (
                  <p className="text-sm text-muted-foreground italic">No keywords yet — collect more reviews!</p>
                ) : data.keywordInsights.positive.map(k => (
                  <span key={k.keyword} className="px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-semibold border border-emerald-100">
                    {k.keyword} <span className="opacity-60">×{k.count}</span>
                  </span>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-xs font-bold text-rose-600 mb-2.5 flex items-center gap-1.5 uppercase tracking-wider">
                <AlertCircle className="w-3.5 h-3.5" /> Areas to improve
              </h4>
              <div className="flex flex-wrap gap-2">
                {data.keywordInsights.negative.length === 0 ? (
                  <p className="text-sm text-muted-foreground italic">No issues detected — great job!</p>
                ) : data.keywordInsights.negative.map(k => (
                  <span key={k.keyword} className="px-2.5 py-1 bg-rose-50 text-rose-700 rounded-lg text-xs font-semibold border border-rose-100">
                    {k.keyword} <span className="opacity-60">×{k.count}</span>
                  </span>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-soft">
          <CardHeader className="pb-3">
            <CardTitle className="font-display text-lg flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-amber-500" /> Suggestions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2.5">
              {data.suggestions.map((s, i) => (
                <li key={i} className="flex items-start gap-3 bg-muted/40 p-3.5 rounded-xl">
                  <div className="bg-amber-100 w-5 h-5 rounded-full flex items-center justify-center text-amber-700 font-bold text-xs shrink-0 mt-0.5">{i + 1}</div>
                  <p className="text-sm text-foreground leading-relaxed">{s}</p>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
