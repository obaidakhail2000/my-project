import { useReviews } from "@/hooks/use-reviews";
import { format } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Star, MessageSquareReply, Filter } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function ReviewsList() {
  const { data: reviews, isLoading } = useReviews();

  if (isLoading) {
    return (
      <div className="p-8 max-w-7xl mx-auto space-y-6">
        <Skeleton className="h-10 w-48 mb-8" />
        {[1,2,3].map(i => <Skeleton key={i} className="h-32 rounded-2xl" />)}
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">All Reviews</h1>
          <p className="text-muted-foreground mt-1">Monitor and respond to customer feedback.</p>
        </div>
        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground bg-white px-4 py-2 rounded-xl shadow-sm border border-border/50">
          <Filter className="w-4 h-4" /> Filter
        </div>
      </div>

      <div className="space-y-4">
        {reviews?.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-border/60">
            <p className="text-muted-foreground">No reviews collected yet.</p>
          </div>
        ) : (
          reviews?.map((review) => (
            <Card key={review.id} className="border-0 shadow-soft overflow-hidden hover-elevate bg-white transition-colors hover:bg-gray-50/50">
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row gap-6">
                  {/* Left Column: Rating & Meta */}
                  <div className="sm:w-48 shrink-0 flex flex-col justify-between border-b sm:border-b-0 sm:border-r border-border/50 pb-4 sm:pb-0 pr-0 sm:pr-4">
                    <div>
                      <div className="flex items-center gap-1 text-yellow-400 mb-2">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`w-5 h-5 ${i < review.rating ? "fill-current" : "fill-muted text-muted"}`} />
                        ))}
                      </div>
                      <div className="text-2xl font-display font-bold text-foreground">{review.rating}.0</div>
                    </div>
                    <div className="mt-4">
                      {review.tableId && <Badge variant="secondary" className="mb-2">Table {review.tableId}</Badge>}
                      <p className="text-xs text-muted-foreground font-medium">
                        {review.createdAt ? format(new Date(review.createdAt), "MMM d, yyyy h:mm a") : "Recent"}
                      </p>
                    </div>
                  </div>
                  
                  {/* Right Column: Content */}
                  <div className="flex-1 min-w-0">
                    <p className="text-foreground/90 text-[15px] leading-relaxed mb-4">
                      {review.feedback ? `"${review.feedback}"` : <span className="italic text-muted-foreground">No written feedback provided.</span>}
                    </p>
                    
                    {review.reply && (
                      <div className="bg-primary/5 rounded-xl p-4 mt-2 border border-primary/10">
                        <div className="flex items-center gap-2 text-primary font-semibold text-sm mb-1">
                          <MessageSquareReply className="w-4 h-4" /> Auto-Reply Sent
                        </div>
                        <p className="text-sm text-foreground/80">{review.reply}</p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
