import { useState } from "react";
import { useRoute } from "wouter";
import { useCreateReview } from "@/hooks/use-reviews";
import { useSettings } from "@/hooks/use-settings";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { motion, AnimatePresence } from "framer-motion";
import { Star, ArrowRight, Heart } from "lucide-react";

export default function ReviewFlow() {
  const [match, params] = useRoute("/review/:tableId");
  const tableId = match && params?.tableId ? parseInt(params.tableId) : undefined;
  
  const { data: settings } = useSettings();
  const createReview = useCreateReview();

  const [rating, setRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [step, setStep] = useState<'rating' | 'feedback' | 'google' | 'done'>('rating');
  const [feedback, setFeedback] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRatingSelect = async (r: number) => {
    setRating(r);
    // If rating is 4 or 5, auto-submit rating and show Google link
    if (r >= 4) {
      await createReview.mutateAsync({ tableId, rating: r });
      setTimeout(() => setStep('google'), 600);
    } else {
      // If 1-3, move to feedback form
      setTimeout(() => setStep('feedback'), 600);
    }
  };

  const handleFeedbackSubmit = async () => {
    setIsSubmitting(true);
    await createReview.mutateAsync({ tableId, rating, feedback });
    setIsSubmitting(false);
    setStep('done');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 to-accent/5 flex items-center justify-center p-4 selection:bg-primary/20">
      <div className="w-full max-w-md bg-white rounded-[2rem] shadow-2xl overflow-hidden relative">
        <div className="h-32 bg-gradient-primary w-full absolute top-0 left-0 rounded-b-[3rem] -translate-y-8 scale-110" />
        
        <div className="relative z-10 pt-12 pb-8 px-8 flex flex-col items-center min-h-[400px]">
          <div className="w-20 h-20 bg-white rounded-2xl shadow-lg flex items-center justify-center mb-6 overflow-hidden">
            <Heart className="w-10 h-10 text-primary" fill="currentColor" />
          </div>

          <AnimatePresence mode="wait">
            {step === 'rating' && (
              <motion.div 
                key="rating"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="text-center w-full flex flex-col items-center"
              >
                <h2 className="text-2xl font-display font-bold text-foreground mb-2">How was your experience?</h2>
                <p className="text-muted-foreground mb-8 text-sm">We'd love to hear your feedback!</p>
                
                <div className="flex items-center justify-center gap-2 mb-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <motion.button
                      key={star}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => handleRatingSelect(star)}
                      className="p-1 focus:outline-none"
                    >
                      <Star 
                        className={`w-12 h-12 transition-all duration-200 ${
                          star <= (hoverRating || rating) 
                            ? "fill-yellow-400 text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.5)]" 
                            : "fill-muted text-muted-foreground/30"
                        }`}
                      />
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 'google' && (
              <motion.div 
                key="google"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="text-center w-full flex flex-col items-center"
              >
                <h2 className="text-2xl font-display font-bold text-foreground mb-4">We're thrilled! 🎉</h2>
                <p className="text-foreground/80 mb-8 leading-relaxed">
                  Thank you for the {rating}-star rating! It would mean the world to us if you could share your experience on Google.
                </p>
                <a 
                  href={settings?.googleReviewUrl || "#"} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-full block"
                >
                  <Button className="w-full bg-[#4285F4] hover:bg-[#3367D6] text-white rounded-xl h-14 text-lg font-semibold shadow-lg shadow-blue-500/30 hover:-translate-y-1 transition-all">
                    Leave a Google Review
                  </Button>
                </a>
                <button 
                  onClick={() => setStep('done')}
                  className="mt-6 text-sm text-muted-foreground hover:text-foreground underline underline-offset-4"
                >
                  No thanks, maybe later
                </button>
              </motion.div>
            )}

            {step === 'feedback' && (
              <motion.div 
                key="feedback"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="w-full flex flex-col"
              >
                <h2 className="text-2xl font-display font-bold text-foreground text-center mb-2">Help us improve</h2>
                <p className="text-muted-foreground text-center mb-6 text-sm">We're sorry we didn't meet your expectations. How can we do better?</p>
                
                <Textarea 
                  placeholder="Tell us about your experience..."
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  className="min-h-[120px] rounded-xl border-border/60 focus-visible:ring-primary/20 mb-6 bg-muted/30"
                />
                
                <Button 
                  onClick={handleFeedbackSubmit}
                  disabled={isSubmitting || !feedback.trim()}
                  className="w-full bg-gradient-primary text-white rounded-xl h-12 text-md font-semibold shadow-lg hover:shadow-xl transition-all"
                >
                  {isSubmitting ? "Submitting..." : "Submit Feedback"}
                  {!isSubmitting && <ArrowRight className="w-5 h-5 ml-2" />}
                </Button>
              </motion.div>
            )}

            {step === 'done' && (
              <motion.div 
                key="done"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center w-full flex flex-col items-center py-8"
              >
                <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-6 text-emerald-600">
                  <Heart className="w-8 h-8 fill-current" />
                </div>
                <h2 className="text-2xl font-display font-bold text-foreground mb-2">Thank You!</h2>
                <p className="text-muted-foreground">Your feedback has been received and helps us serve you better.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
