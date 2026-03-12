import { useDashboard } from "@/hooks/use-dashboard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, LineChart, Line, CartesianGrid, Cell } from "recharts";
import { TrendingUp, Star, ThumbsUp, AlertCircle, Activity } from "lucide-react";
import { useReviews } from "@/hooks/use-reviews";
import { format } from "date-fns";

export default function Analytics() {
  const { data, isLoading } = useDashboard();
  const { data: reviews } = useReviews();

  if (isLoading) {
    return (
      <div className="p-8 max-w-7xl mx-auto space-y-6">
        <Skeleton className="h-10 w-48 mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1,2,3].map(i => <Skeleton key={i} className="h-32 rounded-2xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-72 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  if (!data) return null;

  const ratingColors = {
    5: "#22c55e",
    4: "#84cc16",
    3: "#f59e0b",
    2: "#f97316",
    1: "#ef4444",
  };

  const totalReviews = data.stats.totalReviews;
  const recentActivity = reviews?.slice(0, 8) || [];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Analytics</h1>
        <p className="text-muted-foreground mt-1">Detailed insights into your restaurant's reputation performance.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          {
            label: "Reputation Score",
            value: `${data.stats.reputationScore.toFixed(1)} / 5`,
            icon: Star,
            color: "text-yellow-500",
            bg: "bg-yellow-50",
            sub: "Based on all reviews"
          },
          {
            label: "Positive Feedback",
            value: `${data.stats.positiveRatio}%`,
            icon: ThumbsUp,
            color: "text-emerald-500",
            bg: "bg-emerald-50",
            sub: "4+ star reviews"
          },
          {
            label: "Total Reviews",
            value: data.stats.totalReviews,
            icon: Activity,
            color: "text-primary",
            bg: "bg-primary/10",
            sub: "All time collected"
          },
          {
            label: "Avg. Rating",
            value: data.stats.averageRating.toFixed(1),
            icon: TrendingUp,
            color: "text-blue-500",
            bg: "bg-blue-50",
            sub: "Star average"
          },
        ].map(({ label, value, icon: Icon, color, bg, sub }) => (
          <Card key={label} className="border-0 shadow-soft bg-white" data-testid={`card-kpi-${label.toLowerCase().replace(/\s+/g, '-')}`}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground font-medium">{label}</p>
                  <p className="text-2xl font-bold font-display text-foreground">{value}</p>
                  <p className="text-xs text-muted-foreground">{sub}</p>
                </div>
                <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center shrink-0`}>
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Rating Distribution */}
        <Card className="border-0 shadow-soft">
          <CardHeader>
            <CardTitle className="font-display text-xl flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-400 fill-current" />
              Rating Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.ratingDistribution.map(({ rating, count }) => {
                const pct = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;
                const color = ratingColors[rating as keyof typeof ratingColors];
                return (
                  <div key={rating} className="flex items-center gap-3" data-testid={`row-rating-${rating}`}>
                    <div className="flex items-center gap-1 w-20 shrink-0">
                      <span className="text-sm font-semibold text-foreground">{rating}</span>
                      <Star className="w-3.5 h-3.5 text-yellow-400 fill-current" />
                    </div>
                    <div className="flex-1 bg-muted rounded-full h-3 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, backgroundColor: color }}
                      />
                    </div>
                    <span className="w-12 text-right text-sm text-muted-foreground font-medium">{count}</span>
                    <span className="w-10 text-right text-xs text-muted-foreground">{pct}%</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Weekly Trend */}
        <Card className="border-0 shadow-soft">
          <CardHeader>
            <CardTitle className="font-display text-xl flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Weekly Review Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.trends} barCategoryGap="30%">
                  <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.5} />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#888', fontSize: 12 }} dy={8} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#888', fontSize: 12 }} dx={-8} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 40px -10px rgba(0,0,0,0.15)' }}
                    formatter={(val: any) => [val, 'Reviews']}
                  />
                  <Bar dataKey="count" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Average Rating by Day */}
        <Card className="border-0 shadow-soft">
          <CardHeader>
            <CardTitle className="font-display text-xl flex items-center gap-2">
              <Activity className="w-5 h-5 text-accent" />
              Average Rating by Day
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.trends}>
                  <defs>
                    <linearGradient id="avgGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.5} />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#888', fontSize: 12 }} dy={8} />
                  <YAxis domain={[0, 5]} axisLine={false} tickLine={false} tick={{ fill: '#888', fontSize: 12 }} dx={-8} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 40px -10px rgba(0,0,0,0.15)' }}
                    formatter={(val: any) => [val || 'No data', 'Avg Rating']}
                  />
                  <Line
                    type="monotone"
                    dataKey="avgRating"
                    stroke="hsl(var(--accent))"
                    strokeWidth={2.5}
                    dot={{ fill: 'hsl(var(--accent))', r: 4, strokeWidth: 2, stroke: 'white' }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity Timeline */}
        <Card className="border-0 shadow-soft">
          <CardHeader>
            <CardTitle className="font-display text-xl flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              Review Activity Timeline
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-[230px] overflow-y-auto pr-1">
              {recentActivity.length === 0 ? (
                <p className="text-muted-foreground text-sm py-4 text-center">No reviews yet.</p>
              ) : (
                recentActivity.map((review: any) => (
                  <div key={review.id} className="flex items-start gap-3 py-2 border-b border-border/40 last:border-0" data-testid={`row-activity-${review.id}`}>
                    <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${
                      review.rating >= 4 ? 'bg-emerald-400' : review.rating === 3 ? 'bg-yellow-400' : 'bg-red-400'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1 flex-wrap">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`w-3 h-3 ${i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'fill-muted text-muted'}`} />
                        ))}
                        <span className="text-xs text-muted-foreground ml-1">
                          {review.createdAt ? format(new Date(review.createdAt), "MMM d, h:mm a") : ""}
                        </span>
                      </div>
                      {review.feedback && (
                        <p className="text-xs text-foreground/70 mt-1 truncate">{review.feedback}</p>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
