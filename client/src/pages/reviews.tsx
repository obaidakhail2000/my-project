import { useState } from "react";
import { useReviews, useUpdateReviewReply } from "@/hooks/use-reviews";
import { format } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Star, MessageSquareReply, Sparkles, ChevronDown, ChevronUp, Check, Edit3 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { generateAIReplySuggestions } from "@/lib/ai-replies";
import { useToast } from "@/hooks/use-toast";
import type { Review } from "@shared/schema";

function StarFilter({ active, onChange }: { active: number | null; onChange: (v: number | null) => void }) {
  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      <span className="text-xs font-semibold text-muted-foreground mr-1 hidden sm:inline">Filter:</span>
      {[null, 5, 4, 3, 2, 1].map(n => (
        <button
          key={n ?? 'all'}
          data-testid={n ? `filter-${n}-star` : 'filter-all'}
          onClick={() => onChange(n)}
          className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
            active === n ? 'bg-primary text-white shadow-sm' : 'bg-muted text-muted-foreground hover:bg-muted/80'
          }`}
        >
          {n ? <>{n} <Star className="w-3 h-3 fill-current" /></> : 'All'}
        </button>
      ))}
    </div>
  );
}

function AISuggestions({ rating, feedback, onSelect }: {
  rating: number; feedback: string | null; onSelect: (t: string) => void;
}) {
  const suggestions = generateAIReplySuggestions(rating, feedback || "");
  const toneColors: Record<string, string> = {
    grateful: "bg-emerald-50 text-emerald-700 border-emerald-100",
    apologetic: "bg-rose-50 text-rose-700 border-rose-100",
    professional: "bg-blue-50 text-blue-700 border-blue-100",
    warm: "bg-amber-50 text-amber-700 border-amber-100",
  };

  return (
    <div className="space-y-2 mt-4 border-t border-border/40 pt-4">
      <div className="flex items-center gap-2 text-sm font-semibold text-violet-600">
        <Sparkles className="w-4 h-4" /> AI-Suggested Replies
      </div>
      {suggestions.map((s, i) => (
        <div key={i} className="bg-violet-50/50 rounded-xl p-3 border border-violet-100/80">
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs text-foreground/80 leading-relaxed flex-1">{s.text}</p>
            <Button size="sm" data-testid={`button-use-suggestion-${i}`} onClick={() => onSelect(s.text)} className="shrink-0 text-xs h-7 px-2.5 rounded-lg ml-2">Use</Button>
          </div>
          <div className="mt-1.5">
            <span className={`text-xs px-2 py-0.5 rounded-md border font-medium ${toneColors[s.tone] || toneColors.professional}`}>{s.tone}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function ReviewCard({ review }: { review: Review }) {
  const [expanded, setExpanded] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [customReply, setCustomReply] = useState(review.reply || "");
  const updateReply = useUpdateReviewReply();
  const { toast } = useToast();

  const handleSave = async () => {
    if (!customReply.trim()) return;
    try {
      await updateReply.mutateAsync({ id: review.id, reply: customReply.trim() });
      setEditMode(false);
      toast({ title: "Reply saved!" });
    } catch {
      toast({ title: "Failed to save", variant: "destructive" });
    }
  };

  const ratingColor = review.rating >= 4 ? "text-emerald-600 bg-emerald-50" : review.rating === 3 ? "text-amber-600 bg-amber-50" : "text-rose-600 bg-rose-50";

  return (
    <Card className="border-0 shadow-soft bg-white" data-testid={`card-review-${review.id}`}>
      <CardContent className="p-5">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Rating column */}
          <div className="sm:w-36 shrink-0">
            <div className={`inline-flex items-center justify-center w-12 h-12 rounded-2xl mb-2 ${ratingColor}`}>
              <span className="text-xl font-display font-black">{review.rating}</span>
            </div>
            <div className="flex gap-0.5 mb-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className={`w-3.5 h-3.5 ${i < review.rating ? "fill-yellow-400 text-yellow-400" : "fill-muted text-muted"}`} />
              ))}
            </div>
            {review.tableId && <Badge variant="secondary" className="text-xs mb-1.5">Table {review.tableId}</Badge>}
            <p className="text-xs text-muted-foreground">
              {review.createdAt ? format(new Date(review.createdAt), "MMM d, yyyy") : ""}
            </p>
            <p className="text-xs text-muted-foreground">
              {review.createdAt ? format(new Date(review.createdAt), "h:mm a") : ""}
            </p>
          </div>

          {/* Content column */}
          <div className="flex-1 min-w-0">
            <p className="text-sm text-foreground/85 leading-relaxed mb-3">
              {review.feedback
                ? `"${review.feedback}"`
                : <span className="italic text-muted-foreground">No written feedback.</span>
              }
            </p>

            {/* Current reply */}
            {review.reply && !editMode && (
              <div className="bg-primary/5 rounded-xl p-3 border border-primary/10 mb-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-primary flex items-center gap-1">
                    <MessageSquareReply className="w-3.5 h-3.5" /> Restaurant Reply
                  </span>
                  <button
                    data-testid={`button-edit-reply-${review.id}`}
                    onClick={() => { setEditMode(true); setCustomReply(review.reply || ""); }}
                    className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1 transition-colors"
                  >
                    <Edit3 className="w-3 h-3" /> Edit
                  </button>
                </div>
                <p className="text-xs text-foreground/75 leading-relaxed">{review.reply}</p>
              </div>
            )}

            {/* Edit reply form */}
            {editMode && (
              <div className="space-y-2 mb-3">
                <Textarea
                  data-testid={`input-reply-${review.id}`}
                  value={customReply}
                  onChange={e => setCustomReply(e.target.value)}
                  className="min-h-[90px] text-sm rounded-xl border-border/60 focus-visible:ring-primary/20 resize-none"
                  placeholder="Write your reply..."
                />
                <div className="flex gap-2">
                  <Button size="sm" data-testid={`button-save-reply-${review.id}`} onClick={handleSave}
                    disabled={updateReply.isPending || !customReply.trim()} className="rounded-xl h-8 text-xs gap-1.5">
                    <Check className="w-3.5 h-3.5" />
                    {updateReply.isPending ? "Saving..." : "Save Reply"}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setEditMode(false)} className="rounded-xl h-8 text-xs">Cancel</Button>
                </div>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex items-center gap-3 flex-wrap mt-1">
              {!editMode && (
                <button
                  data-testid={`button-reply-${review.id}`}
                  onClick={() => { setEditMode(true); }}
                  className="text-xs font-semibold text-primary hover:underline underline-offset-4 flex items-center gap-1"
                >
                  <MessageSquareReply className="w-3.5 h-3.5" />
                  {review.reply ? "Edit Reply" : "Add Reply"}
                </button>
              )}
              <button
                data-testid={`button-toggle-suggestions-${review.id}`}
                onClick={() => { setExpanded(!expanded); if (!editMode) setEditMode(true); }}
                className="text-xs font-semibold text-violet-600 hover:underline underline-offset-4 flex items-center gap-1"
              >
                <Sparkles className="w-3.5 h-3.5" /> AI Suggestions
                {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
            </div>

            {expanded && (
              <AISuggestions
                rating={review.rating}
                feedback={review.feedback}
                onSelect={(t) => { setCustomReply(t); setExpanded(false); }}
              />
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function ReviewsList() {
  const { data: reviews, isLoading } = useReviews();
  const [filterRating, setFilterRating] = useState<number | null>(null);

  const filtered = filterRating
    ? reviews?.filter((r: Review) => r.rating === filterRating)
    : reviews;

  if (isLoading) {
    return (
      <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-4">
        <Skeleton className="h-8 w-48" />
        {[1, 2, 3].map(i => <Skeleton key={i} className="h-40 rounded-2xl" />)}
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-5 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl lg:text-3xl font-display font-bold text-foreground">Customer Reviews</h1>
        <p className="text-muted-foreground mt-0.5 text-sm">
          {reviews?.length || 0} reviews · AI suggestions available for every review
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-border/50 p-3.5 shadow-sm">
        <StarFilter active={filterRating} onChange={setFilterRating} />
      </div>

      <div className="space-y-3">
        {!filtered || filtered.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-border/60">
            <Star className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-30" />
            <p className="text-muted-foreground font-medium">
              {filterRating ? `No ${filterRating}-star reviews yet.` : "No reviews collected yet."}
            </p>
          </div>
        ) : (
          filtered.map((review: Review) => <ReviewCard key={review.id} review={review} />)
        )}
      </div>
    </div>
  );
}
