import { useDashboard } from "@/hooks/use-dashboard";
import { Link } from "wouter";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageSquare, Users, Send, Star, ArrowUpRight, CheckCircle2, AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

function StatCard({ 
  title, value, icon: Icon, href, trend 
}: { 
  title: string; value: string | number; icon: any; href: string; trend?: string 
}) {
  return (
    <Link href={href}>
      <Card className="hover-elevate cursor-pointer border-0 shadow-soft bg-white group overflow-hidden relative">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">{title}</p>
              <p className="text-3xl font-display font-bold text-foreground">{value}</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Icon className="w-6 h-6 text-primary" />
            </div>
          </div>
          {trend && (
            <div className="mt-4 flex items-center text-sm font-medium text-emerald-600">
              <ArrowUpRight className="w-4 h-4 mr-1" />
              {trend}
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}

export default function Dashboard() {
  const { data, isLoading, error } = useDashboard();

  if (isLoading) {
    return (
      <div className="p-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-32 rounded-2xl" />)}
        </div>
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 flex items-center justify-center h-full">
        <div className="text-center space-y-4">
          <AlertCircle className="w-12 h-12 text-destructive mx-auto" />
          <h2 className="text-xl font-semibold">Failed to load dashboard</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Overview</h1>
        <p className="text-muted-foreground mt-1 text-lg">Here's what's happening with your reputation today.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Reviews" value={data.stats.totalReviews} icon={MessageSquare} href="/reviews" trend="+12% this month" />
        <StatCard title="Average Rating" value={data.stats.averageRating.toFixed(1)} icon={Star} href="/reviews" trend="+0.2 stars" />
        <StatCard title="Active Customers" value={data.stats.activeCustomers} icon={Users} href="/" />
        <StatCard title="Campaigns Sent" value={data.stats.campaignsSent} icon={Send} href="/" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-0 shadow-soft">
          <CardHeader>
            <CardTitle className="font-display text-xl">Rating Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.trends}>
                  <defs>
                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#888', fontSize: 12}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#888', fontSize: 12}} dx={-10} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 40px -10px rgba(0,0,0,0.1)' }}
                  />
                  <Area type="monotone" dataKey="count" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-soft bg-gradient-primary text-white overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
          <CardHeader>
            <CardTitle className="font-display text-xl text-white">Reputation Score</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center h-[300px]">
            <div className="relative w-48 h-48 rounded-full border-8 border-white/20 flex flex-col items-center justify-center">
              <span className="text-5xl font-display font-bold">{data.stats.reputationScore.toFixed(1)}</span>
              <span className="text-white/80 font-medium mt-1">Out of 100</span>
            </div>
            <p className="mt-6 text-center text-white/90 font-medium">Top 5% in your area</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-0 shadow-soft">
          <CardHeader>
            <CardTitle className="font-display text-xl">Keyword Insights</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <h4 className="text-sm font-semibold text-emerald-600 mb-3 flex items-center uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4 mr-2" /> What people love
                </h4>
                <div className="flex flex-wrap gap-2">
                  {data.keywordInsights.positive.map(k => (
                    <span key={k.keyword} className="px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg text-sm font-medium border border-emerald-100">
                      {k.keyword} <span className="opacity-50 ml-1">{k.count}</span>
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-rose-600 mb-3 flex items-center uppercase tracking-wider">
                  <AlertCircle className="w-4 h-4 mr-2" /> Areas for improvement
                </h4>
                <div className="flex flex-wrap gap-2">
                  {data.keywordInsights.negative.map(k => (
                    <span key={k.keyword} className="px-3 py-1.5 bg-rose-50 text-rose-700 rounded-lg text-sm font-medium border border-rose-100">
                      {k.keyword} <span className="opacity-50 ml-1">{k.count}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-soft">
          <CardHeader>
            <CardTitle className="font-display text-xl">AI Suggestions</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-4">
              {data.suggestions.map((sugg, i) => (
                <li key={i} className="flex items-start bg-muted/50 p-4 rounded-xl">
                  <div className="bg-primary/10 w-8 h-8 rounded-full flex items-center justify-center text-primary font-bold mr-4 shrink-0">
                    {i + 1}
                  </div>
                  <p className="text-foreground leading-relaxed pt-1">{sugg}</p>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
