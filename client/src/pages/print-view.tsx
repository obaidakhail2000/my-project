import { useTables } from "@/hooks/use-tables";
import { useSettings } from "@/hooks/use-settings";
import { useAuth } from "@/hooks/use-auth";
import { QRCodeCanvas } from "qrcode.react";
import { Printer, Star, QrCode, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

function PrintCard({ table, restaurantId, restaurantName, origin }: {
  table: any;
  restaurantId: string;
  restaurantName: string;
  origin: string;
}) {
  const qrUrl = `${origin}/r/${restaurantId}/${table.id}`;

  const handleDownload = () => {
    const canvas = document.getElementById(`print-qr-${table.id}`) as HTMLCanvasElement;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `${restaurantName.replace(/\s+/g, '-')}-table-${table.tableNumber}-qr.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div
      className="bg-white border border-border/40 rounded-2xl overflow-hidden shadow-soft"
      data-testid={`print-card-${table.id}`}
    >
      {/* Printable content */}
      <div className="p-6 text-center">
        <div className="mb-1">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
            {restaurantName}
          </span>
        </div>
        <h3 className="text-xl font-display font-bold text-foreground mb-4">
          Table {table.tableNumber}
        </h3>

        {/* QR Code */}
        <div className="flex justify-center mb-4">
          <div className="p-3 border-2 border-dashed border-primary/25 rounded-2xl bg-primary/3">
            <QRCodeCanvas
              id={`print-qr-${table.id}`}
              value={qrUrl}
              size={160}
              level="H"
              fgColor="#1e1b4b"
            />
          </div>
        </div>

        <div className="space-y-1">
          <p className="text-sm font-semibold text-foreground">We value your feedback!</p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Scan the QR code below to rate your experience and help us serve you better.
          </p>
        </div>
        <div className="flex justify-center mt-3">
          {[...Array(5)].map((_, i) => (
            <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="px-4 pb-4 flex gap-2 border-t border-border/30 pt-4">
        <Button
          size="sm"
          variant="secondary"
          className="flex-1 rounded-xl text-xs bg-primary/10 text-primary hover:bg-primary/20"
          onClick={handleDownload}
          data-testid={`button-download-print-${table.id}`}
        >
          <Download className="w-3.5 h-3.5 mr-1.5" /> Download PNG
        </Button>
        <Button
          size="sm"
          variant="secondary"
          className="flex-1 rounded-xl text-xs"
          onClick={() => window.print()}
          data-testid={`button-print-all`}
        >
          <Printer className="w-3.5 h-3.5 mr-1.5" /> Print All
        </Button>
      </div>
    </div>
  );
}

export default function PrintCenter() {
  const { data: tables, isLoading } = useTables();
  const { data: settings } = useSettings();
  const { data: user } = useAuth();

  const restaurantId = user?.restaurantId || user?.id || "";
  const restaurantName = settings?.restaurantName || "Our Restaurant";
  const origin = typeof window !== "undefined" ? window.location.origin : "";

  if (isLoading) {
    return (
      <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
        <Skeleton className="h-8 w-64 mb-4" />
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-80 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Print styles */}
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #print-area, #print-area * { visibility: visible; }
          #print-area { position: fixed; top: 0; left: 0; width: 100%; }
          .no-print { display: none !important; }
          .print-card { page-break-inside: avoid; }
        }
      `}</style>

      <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 no-print">
          <div>
            <h1 className="text-2xl lg:text-3xl font-display font-bold text-foreground">Print Center</h1>
            <p className="text-muted-foreground mt-0.5 text-sm">
              Download or print QR cards for each table. Place them at your tables.
            </p>
          </div>
          <Button
            onClick={() => window.print()}
            className="rounded-xl gap-2 shadow-md shadow-primary/20 no-print"
            data-testid="button-print-all"
          >
            <Printer className="w-4 h-4" /> Print All Cards
          </Button>
        </div>

        {/* Info bar */}
        <div className="bg-primary/5 border border-primary/15 rounded-2xl p-4 flex items-start gap-3 no-print">
          <QrCode className="w-5 h-5 text-primary shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-foreground">How to use</p>
            <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
              Download or print each card and place it at the corresponding table. Customers scan the QR code with their phone to rate their experience. 4–5 star reviews redirect to Google; 1–3 star reviews are collected privately.
            </p>
          </div>
        </div>

        {!tables || tables.length === 0 ? (
          <div className="bg-white border-2 border-dashed border-border/60 rounded-3xl p-12 text-center flex flex-col items-center">
            <QrCode className="w-12 h-12 text-muted-foreground mb-3 opacity-30" />
            <h3 className="text-lg font-semibold mb-2">No tables yet</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Add tables in the Tables & QR page first.
            </p>
            <Button variant="outline" asChild className="rounded-xl">
              <a href="/dashboard/tables">Go to Tables</a>
            </Button>
          </div>
        ) : (
          <div id="print-area" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {tables.map((table: any) => (
              <div key={table.id} className="print-card">
                <PrintCard
                  table={table}
                  restaurantId={restaurantId}
                  restaurantName={restaurantName}
                  origin={origin}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
