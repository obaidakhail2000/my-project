import { useTopReviews } from "@/hooks/use-reviews";
import { useSettings } from "@/hooks/use-settings";
import { QRCodeCanvas } from "qrcode.react";
import { Printer, Star } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PrintView() {
  const { data: topReviews } = useTopReviews();
  const { data: settings } = useSettings();
  
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const generalQrUrl = `${origin}/review`;

  return (
    <div className="min-h-screen bg-gray-100 p-8 flex flex-col items-center">
      <div className="w-full max-w-4xl flex justify-between items-center mb-8 no-print">
        <div>
          <h1 className="text-2xl font-bold font-display">Print Center</h1>
          <p className="text-muted-foreground">Print this poster to place at your entrance or front desk.</p>
        </div>
        <Button 
          onClick={() => window.print()}
          className="bg-primary hover:bg-primary/90 text-white shadow-lg rounded-xl"
        >
          <Printer className="w-5 h-5 mr-2" /> Print Poster
        </Button>
      </div>

      {/* A4 Document Area */}
      <div className="w-[210mm] min-h-[297mm] bg-white shadow-2xl p-16 print:shadow-none print:p-8 flex flex-col justify-between border border-border/30">
        
        {/* Header */}
        <div className="text-center space-y-6">
          <div className="w-24 h-24 mx-auto bg-gradient-primary rounded-3xl flex items-center justify-center text-white shadow-xl">
            <Star className="w-12 h-12 fill-current" />
          </div>
          <h1 className="text-5xl font-display font-extrabold text-gray-900 tracking-tight">
            We value your feedback!
          </h1>
          <p className="text-2xl text-gray-500 font-medium">
            Scan the QR code below to share your experience with us.
          </p>
        </div>

        {/* QR Code Section */}
        <div className="flex-1 flex flex-col items-center justify-center py-16">
          <div className="p-8 border-4 border-dashed border-primary/30 rounded-[3rem] bg-primary/5">
            <QRCodeCanvas 
              value={generalQrUrl} 
              size={300}
              level="H"
              fgColor="#1e1b4b" // very dark purple
            />
          </div>
          <p className="mt-8 text-xl font-bold text-primary tracking-widest uppercase">
            Point your camera here
          </p>
        </div>

        {/* Social Proof (Top Reviews) */}
        {topReviews && topReviews.length > 0 && (
          <div className="mt-auto border-t-2 border-gray-100 pt-12">
            <h3 className="text-center text-xl font-bold text-gray-400 uppercase tracking-widest mb-8">
              See what others are saying
            </h3>
            <div className="grid grid-cols-2 gap-8">
              {topReviews.slice(0, 2).map((review, i) => (
                <div key={i} className="bg-gray-50 p-6 rounded-2xl relative">
                  <div className="text-4xl text-primary/20 absolute top-4 left-4 font-serif">"</div>
                  <div className="flex text-yellow-400 mb-3 relative z-10">
                    {[...Array(5)].map((_, j) => (
                      <Star key={j} className="w-5 h-5 fill-current" />
                    ))}
                  </div>
                  <p className="text-gray-700 italic font-medium relative z-10 text-lg leading-snug">
                    {review.feedback}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
