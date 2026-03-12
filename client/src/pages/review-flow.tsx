import { useState, useEffect } from "react";
import { useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { motion, AnimatePresence } from "framer-motion";
import { Star, ArrowRight, Heart, ExternalLink, CheckCircle } from "lucide-react";

interface PublicSettings {
  restaurantName: string;
  googleReviewUrl: string;
}

export default function ReviewFlow() {
  const [matchNew, paramsNew] = useRoute("/r/:restaurantId/:tableId");
  const [matchLegacy, paramsLegacy] = useRoute("/review/:tableId");

  const restaurantId = matchNew ? paramsNew?.restaurantId : undefined;
  const tableIdStr = matchNew ? paramsNew?.tableId : paramsLegacy?.tableId;
  const tableId = tableIdStr ? parseInt(tableIdStr) : undefined;

  const [publicSettings, setPublicSettings] = useState<PublicSettings | null>(null);
  const [loadingSettings, setLoadingSettings] = useState(true);

  const [rating, setRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [step, setStep] = useState<'rating' | 'feedback' | 'google' | 'done'>('rating');
  const [feedback, setFeedback] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!restaurantId) {
      setLoadingSettings(false);
      return;
    }
    fetch(`/api/public/${restaurantId}/settings`)
      .then(r => r.json())
      .then(d => setPublicSettings(d))
      .catch(() => setPublicSettings({ restaurantName: "Our Restaurant", googleReviewUrl: "" }))
      .finally(() => setLoadingSettings(false));
  }, [restaurantId]);

  const submitReview = async (r: number, fb?: string) => {
    const endpoint = restaurantId
      ? `/api/public/${restaurantId}/reviews`
      : '/api/reviews';

    try {
      await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating: r, feedback: fb || null, tableId: tableId || null }),
        credentials: 'include',
      });
    } catch (e) {
      console.error('Failed to submit review', e);
    }
  };

  const handleRatingSelect = async (r: number) => {
    setRating(r);
    if (r >= 4) {
      await submitReview(r);
      if (publicSettings?.googleReviewUrl) {
        setTimeout(() => setStep('google'), 600);
      } else {
        setTimeout(() => setStep('done'), 600);
      }
    } else {
      setTimeout(() => setStep('feedback'), 600);
    }
  };

  const handleFeedbackSubmit = async () => {
    setIsSubmitting(true);
    await submitReview(rating, feedback);
    setIsSubmitting(false);
    setStep('done');
  };

  const restaurantName = publicSettings?.restaurantName || "Our Restaurant";
  const googleUrl = publicSettings?.googleReviewUrl;

  if (loadingSettings) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#3b0764]/10 to-[#1e3a8a]/10 flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto" />
          <p className="text-muted-foreground text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#3b0764]/10 via-purple-50 to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Card */}
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          {/* Header band */}
          <div className="bg-gradient-to-r from-[#3b0764] to-[#1e3a8a] p-6 text-center">
            <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-3 backdrop-blur-sm">
              <Star className="w-7 h-7 text-yellow-300 fill-current" />
            </div>
            <h1 className="text-white font-bold text-lg leading-tight">{restaurantName}</h1>
            <p className="text-white/70 text-sm mt-0.5">
              {tableId ? `Table ${tableId}` : "Customer Feedback"}
            </p>
          </div>

          {/* Content */}
          <div className="p-6 min-h-[260px] flex flex-col items-center justify-center">
            <AnimatePresence mode="wait">
              {step === 'rating' && (
                <motion.div
                  key="rating"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  className="text-center w-full"
                >
                  <h2 className="text-xl font-bold text-foreground mb-1">How was your experience?</h2>
                  <p className="text-muted-foreground text-sm mb-6">Tap a star to rate us</p>
                  <div className="flex items-center justify-center gap-1 mb-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <motion.button
                        key={star}
                        whileHover={{ scale: 1.15 }}
                        whileTap={{ scale: 0.9 }}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        onTouchStart={() => setHoverRating(star)}
                        onClick={() => handleRatingSelect(star)}
                        className="p-1 focus:outline-none"
                        data-testid={`star-${star}`}
                        aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                      >
                        <Star
                          className={`w-11 h-11 transition-all duration-150 ${
                            star <= (hoverRating || rating)
                              ? "fill-yellow-400 text-yellow-400 drop-shadow-[0_0_6px_rgba(250,204,21,0.6)]"
                              : "fill-gray-100 text-gray-300"
                          }`}
                        />
                      </motion.button>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground mt-3">
                    {hoverRating === 5 ? "Excellent!" : hoverRating === 4 ? "Great!" : hoverRating === 3 ? "Good" : hoverRating === 2 ? "Fair" : hoverRating === 1 ? "Poor" : "Select your rating"}
                  </p>
                </motion.div>
              )}

              {step === 'google' && googleUrl && (
                <motion.div
                  key="google"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  className="text-center w-full"
                >
                  <div className="text-4xl mb-3">🎉</div>
                  <h2 className="text-xl font-bold text-foreground mb-2">Thank you for the {rating} stars!</h2>
                  <p className="text-muted-foreground text-sm mb-6 leading-relaxed">
                    Would you share your experience on Google? It helps us grow and helps others discover us.
                  </p>
                  <a href={googleUrl} target="_blank" rel="noopener noreferrer" className="block w-full mb-3">
                    <Button
                      data-testid="button-google-review"
                      className="w-full bg-[#4285F4] hover:bg-[#3367D6] text-white rounded-xl h-12 text-base font-semibold shadow-lg shadow-blue-500/25 hover:-translate-y-0.5 transition-all gap-2"
                    >
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#fff" opacity=".9"/>
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#fff" opacity=".9"/>
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#fff" opacity=".9"/>
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#fff" opacity=".9"/>
                      </svg>
                      Leave a Google Review
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                  </a>
                  <button
                    onClick={() => setStep('done')}
                    className="text-sm text-muted-foreground hover:text-foreground underline underline-offset-4 transition-colors"
                  >
                    No thanks, maybe later
                  </button>
                </motion.div>
              )}

              {step === 'feedback' && (
                <motion.div
                  key="feedback"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  className="w-full"
                >
                  <h2 className="text-xl font-bold text-foreground text-center mb-1">Help us improve</h2>
                  <p className="text-muted-foreground text-sm text-center mb-4">
                    We're sorry we didn't meet your expectations. What could we do better?
                  </p>
                  <Textarea
                    data-testid="input-feedback"
                    placeholder="Tell us about your experience..."
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    className="min-h-[110px] rounded-xl border-border/60 focus-visible:ring-primary/20 mb-4 bg-muted/30 resize-none"
                  />
                  <Button
                    data-testid="button-submit-feedback"
                    onClick={handleFeedbackSubmit}
                    disabled={isSubmitting || !feedback.trim()}
                    className="w-full rounded-xl h-11 font-semibold gap-2"
                  >
                    {isSubmitting ? "Sending..." : <>Submit Feedback <ArrowRight className="w-4 h-4" /></>}
                  </Button>
                </motion.div>
              )}

              {step === 'done' && (
                <motion.div
                  key="done"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center w-full py-4"
                >
                  <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-8 h-8 text-emerald-600" />
                  </div>
                  <h2 className="text-xl font-bold text-foreground mb-2">Thank You!</h2>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    Your feedback has been received. We appreciate you taking the time to share your experience.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-4 opacity-60">
          Powered by Meta Automation Menu
        </p>
      </div>
    </div>
  );
}
