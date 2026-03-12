import { useState } from "react";
import { useReviews, useUpdateReviewReply } from "@/hooks/use-reviews";
import { format } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Star, MessageSquareReply, Filter, Sparkles, ChevronDown, ChevronUp, Check, Edit3 } from "lucide-react";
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
      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mr-1">Filter:</span>
      <button
        data-testid="filter-all"
        onClick={() => onChange(null)}
        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${active === null ? 'bg-primary text-white shadow-sm' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}
      >
        All
      </button>
      {[5, 4, 3, 2, 1].map(n => (
        <button
          key={n}
          data-testid={`filter-${n}-star`}
          onClick={() => onChange(active === n ? null : n)}
          className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
            active === n ? 'bg-primary text-white shadow-sm' : 'bg-muted text-muted-foreground hover:bg-muted/80'
          }`}
        >
          {n} <Star className="w-3 h-3 fill-current" />
        </button>
      ))}
    </div>
  );
}

function AISuggestions({ rating, feedback, onSelect }: {
  rating: number;
  feedback: string | null;
  onSelect: (text: string) => void;
}) {
  const suggestions = generateAIReplySuggestions(rating, feedback || "");
  const toneColors: Record<string, string> = {
    grateful: "bg-emerald-50 text-emerald-700 border-emerald-100",
    apologetic: "bg-rose-50 text-rose-700 border-rose-100",
    professional: "bg-blue-50 text-blue-700 border-blue-100",
    warm: "bg-amber-50 text-amber-700 border-amber-100",
  };

  return (
    <div className="space-y-3 mt-4">
      <div className="flex items-center gap-2 text-sm font-semibold text-primary">
        <Sparkles className="w-4 h-4" /> AI-Suggested Replies
      </div>
      {suggestions.map((sugg, i) => (
        <div key={i} className="bg-primary/3 rounded-xl p-3 border border-primary/10 group">
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs text-foreground/80 leading-relaxed flex-1">{sugg.text}</p>
            <Button
              size="sm"
              data-testid={`button-use-suggestion-${i}`}
              onClick={() => onSelect(sugg.text)}
              className="shrink-0 text-xs h-7 px-2.5 rounded-lg"
            >
              Use
            </Button>
          </div>
          <div className="mt-2">
            <span className={`text-xs px-2 py-0.5 rounded-md border font-medium ${toneColors[sugg.tone]}`}>
              {sugg.tone}
            </span>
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

  const handleSaveReply = async () => {
    if (!customReply.trim()) return;
    try {
      await updateReply.mutateAsync({ id: review.id, reply: customReply.trim() });
      setEditMode(false);
      toast({ title: "Reply saved!" });
    } catch {
      toast({ title: "Failed to save reply", variant: "destructive" });
    }
  };

  const ratingColor = review.rating >= 4 ? "text-emerald-600" : review.rating === 3 ? "text-amber-600" : "text-rose-600";
  const ratingBg = review.rating >= 4 ? "bg-emerald-50" : review.rating === 3 ? "bg-amber-50" : "bg-rose-50";

  return (
    <Card className="border-0 shadow-soft bg-white" data-testid={`card-review-${review.id}`}>
      <CardContent className="p-5">
        <div className="flex flex-col sm:flex-row gap-5">
          {/* Left: Rating + meta */}
          <div className="sm:w-40 shrink-0">
            <div className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl ${ratingBg} mb-3`}>
              <span className={`text-2xl font-display font-black ${ratingColor}`}>{review.rating}</span>
            </div>
            <div className="flex gap-0.5 mb-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className={`w-4 h-4 ${i < review.rating ? "fill-yellow-400 text-yellow-400" : "fill-muted text-muted"}`} />
              ))}
            </div>
            {review.tableId && <Badge variant="secondary" className="mb-1.5 text-xs">Table {review.tableId}</Badge>}
            <p className="text-xs text-muted-foreground">
              {review.createdAt ? format(new Date(review.createdAt), "MMM d, yyyy") : ""}
            </p>
            <p className="text-xs text-muted-foreground">
              {review.createdAt ? format(new Date(review.createdAt), "h:mm a") : ""}
            </p>
          </div>

          {/* Right: Content */}
          <div className="flex-1 min-w-0">
            <p className="text-foreground/90 text-sm leading-relaxed mb-4">
              {review.feedback
                ? `"${review.feedback}"`
                : <span className="italic text-muted-foreground text-sm">No written feedback provided.</span>
              }
            </p>

            {/* Current reply */}
            {review.reply && !editMode && (
              <div className="bg-primary/5 rounded-xl p-3.5 border border-primary/10 mb-3">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-1.5 text-primary font-semibold text-xs">
                    <MessageSquareReply className="w-3.5 h-3.5" /> Restaurant Reply
                  </div>
                  <button
                    data-testid={`button-edit-reply-${review.id}`}
                    onClick={() => { setEditMode(true); setCustomReply(review.reply || ""); }}
                    className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1 transition-colors"
                  >
                    <Edit3 className="w-3 h-3" /> Edit
                  </button>
                </div>
                <p className="text-xs text-foreground/80 leading-relaxed">{review.reply}</p>
              </div>
            )}

            {/* Edit mode */}
            {editMode && (
              <div className="space-y-2 mb-3">
                <Textarea
                  data-testid={`input-reply-${review.id}`}
                  value={customReply}
                  onChange={e => setCustomReply(e.target.value)}
                  className="min-h-[100px] text-sm rounded-xl border-border/60 focus-visible:ring-primary/20"
                  placeholder="Write your reply..."
                />
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    data-testid={`button-save-reply-${review.id}`}
                    onClick={handleSaveReply}
                    disabled={updateReply.isPending || !customReply.trim()}
                    className="rounded-xl h-8 text-xs"
                  >
                    <Check className="w-3.5 h-3.5 mr-1" />
                    {updateReply.isPending ? "Saving..." : "Save Reply"}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setEditMode(false)} className="rounded-xl h-8 text-xs">
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex items-center gap-2 flex-wrap">
              {!editMode && (
                <button
                  data-testid={`button-reply-${review.id}`}
                  onClick={() => { setEditMode(true); setExpanded(true); if (!review.reply) setCustomReply(""); }}
                  className="text-xs font-semibold text-primary hover:underline underline-offset-4 flex items-center gap-1"
                >
                  <MessageSquareReply className="w-3.5 h-3.5" />
                  {review.reply ? "Change Reply" : "Add Reply"}
                </button>
              )}
              <button
                data-testid={`button-toggle-suggestions-${review.id}`}
                onClick={() => { setExpanded(!expanded); setEditMode(true); }}
                className="text-xs font-semibold text-violet-600 hover:underline underline-offset-4 flex items-center gap-1"
              >
                <Sparkles className="w-3.5 h-3.5" />
                AI Suggestions
                {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
            </div>

            {/* AI Suggestions panel */}
            {expanded && (
              <AISuggestions
                rating={review.rating}
                feedback={review.feedback}
                onSelect={(text) => { setCustomReply(text); setExpanded(false); }}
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
      <div className="p-8 max-w-7xl mx-auto space-y-6">
        <Skeleton className="h-10 w-48 mb-6" />
        {[1,2,3].map(i => <Skeleton key={i} className="h-40 rounded-2xl" />)}
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-display font-bold text-foreground">Customer Reviews</h1>
          <p className="text-muted-foreground mt-0.5 text-sm">
            {reviews?.length || 0} reviews · Use AI suggestions to craft the perfect reply
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-border/50 p-4 shadow-sm">
        <StarFilter active={filterRating} onChange={setFilterRating} />
      </div>

      <div className="space-y-4">
        {!filtered || filtered.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-border/60">
            <Star className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-30" />
            <p className="text-muted-foreground font-medium">
              {filterRating ? `No ${filterRating}-star reviews yet.` : "No reviews collected yet."}
            </p>
          </div>
        ) : (
          filtered.map((review: Review) => (
            <ReviewCard key={review.id} review={review} />
          ))
        )}
      </div>
    </div>
  );
}
