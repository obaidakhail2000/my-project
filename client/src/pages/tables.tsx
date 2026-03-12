import { useState, useRef } from "react";
import { useTables, useCreateTable, useDeleteTable } from "@/hooks/use-tables";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { QRCodeCanvas } from "qrcode.react";
import { Plus, Download, Trash2, QrCode, Printer, Copy, Check } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

function TableCard({ table, restaurantId, origin }: { table: any; restaurantId: string; origin: string }) {
  const deleteTable = useDeleteTable();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const qrUrl = `${origin}/r/${restaurantId}/${table.id}`;

  const handleDownload = () => {
    const canvas = document.getElementById(`qr-${table.id}`) as HTMLCanvasElement;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `table-${table.tableNumber}-qr.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    toast({ title: "QR code downloaded!" });
  };

  const handlePrint = () => {
    const canvas = document.getElementById(`qr-${table.id}`) as HTMLCanvasElement;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL("image/png");
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Table ${table.tableNumber} QR Code</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: Arial, sans-serif; display: flex; align-items: center; justify-content: center; min-height: 100vh; background: white; }
            .card { text-align: center; padding: 48px 40px; border: 2px solid #e5e7eb; border-radius: 24px; max-width: 320px; }
            .logo { font-size: 12px; color: #6b7280; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 8px; }
            h1 { font-size: 28px; font-weight: 800; color: #1f2937; margin-bottom: 4px; }
            .table-num { font-size: 18px; color: #6b7280; margin-bottom: 28px; }
            img { width: 200px; height: 200px; margin-bottom: 20px; }
            .msg { font-size: 14px; color: #374151; line-height: 1.5; }
            .msg strong { display: block; font-size: 16px; margin-bottom: 4px; }
          </style>
        </head>
        <body>
          <div class="card">
            <p class="logo">Meta Automation Menu</p>
            <img src="${dataUrl}" alt="QR Code" />
            <div class="msg">
              <strong>We value your feedback!</strong>
              Scan the QR code to rate your experience at Table ${table.tableNumber}
            </div>
          </div>
          <script>window.onload = () => window.print();</script>
        </body>
      </html>
    `);
    win.document.close();
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(qrUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({ title: "Link copied!" });
    } catch {
      toast({ title: "Failed to copy", variant: "destructive" });
    }
  };

  return (
    <Card className="border-0 shadow-soft overflow-hidden" data-testid={`card-table-${table.id}`}>
      <div className="bg-gradient-to-br from-primary/5 to-accent/5 p-5 flex justify-center border-b border-border/40">
        <div className="bg-white p-3 rounded-2xl shadow-sm">
          <QRCodeCanvas
            id={`qr-${table.id}`}
            value={qrUrl}
            size={148}
            level="H"
            fgColor="#1e1b4b"
            imageSettings={{
              src: "",
              height: 0,
              width: 0,
              excavate: false,
            }}
          />
        </div>
      </div>

      <CardContent className="p-4 pb-2">
        <div className="text-center mb-2">
          <h3 className="font-display font-bold text-lg text-foreground">Table {table.tableNumber}</h3>
        </div>
        <button
          onClick={handleCopy}
          data-testid={`button-copy-${table.id}`}
          className="w-full flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground bg-muted/50 rounded-lg px-3 py-2 transition-colors group"
        >
          <span className="truncate flex-1 text-left">{qrUrl}</span>
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> : <Copy className="w-3.5 h-3.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />}
        </button>
      </CardContent>

      <CardFooter className="p-4 pt-3 gap-2 flex-wrap">
        <Button
          variant="secondary"
          size="sm"
          className="flex-1 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 text-xs"
          onClick={handleDownload}
          data-testid={`button-download-${table.id}`}
        >
          <Download className="w-3.5 h-3.5 mr-1.5" /> Download
        </Button>
        <Button
          variant="secondary"
          size="sm"
          className="flex-1 rounded-xl bg-muted text-foreground hover:bg-muted/80 text-xs"
          onClick={handlePrint}
          data-testid={`button-print-${table.id}`}
        >
          <Printer className="w-3.5 h-3.5 mr-1.5" /> Print
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="rounded-xl shrink-0 text-destructive border-destructive/20 hover:bg-destructive/10 h-8 w-8"
          onClick={() => { if (confirm('Delete this table?')) deleteTable.mutate(table.id); }}
          data-testid={`button-delete-${table.id}`}
        >
          <Trash2 className="w-3.5 h-3.5" />
        </Button>
      </CardFooter>
    </Card>
  );
}

export default function Tables() {
  const { data: tables, isLoading } = useTables();
  const { data: user } = useAuth();
  const createTable = useCreateTable();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [tableNumber, setTableNumber] = useState("");

  const restaurantId = user?.restaurantId || user?.id || "";
  const origin = typeof window !== "undefined" ? window.location.origin : "";

  const handleCreate = async () => {
    if (!tableNumber.trim()) return;
    try {
      await createTable.mutateAsync({ tableNumber });
      setIsOpen(false);
      setTableNumber("");
      toast({ title: "Table added! QR code is ready." });
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 lg:p-8 max-w-7xl mx-auto">
        <Skeleton className="h-8 w-64 mb-8" />
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-72 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-display font-bold text-foreground">Tables & QR Codes</h1>
          <p className="text-muted-foreground mt-0.5 text-sm">
            Each table gets a unique QR code. Customers scan it to leave a review.
          </p>
        </div>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button
              data-testid="button-add-table"
              className="rounded-xl shadow-md shadow-primary/20 gap-2"
            >
              <Plus className="w-4 h-4" /> Add Table
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-sm rounded-2xl border-0 shadow-2xl">
            <DialogHeader>
              <DialogTitle className="font-display text-xl">Add New Table</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label htmlFor="tableNumber">Table Number / Name</Label>
                <Input
                  id="tableNumber"
                  data-testid="input-table-number"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                  placeholder="e.g. 12, Patio-1, Bar-3"
                  className="rounded-xl border-border/50 focus-visible:ring-primary/20"
                  autoFocus
                />
              </div>
              <p className="text-xs text-muted-foreground">
                A QR code will be instantly generated pointing to:<br />
                <code className="text-primary/80 text-[10px] break-all">
                  {origin}/r/{restaurantId}/[table-id]
                </code>
              </p>
            </div>
            <DialogFooter>
              <Button
                data-testid="button-confirm-add-table"
                onClick={handleCreate}
                disabled={createTable.isPending || !tableNumber.trim()}
                className="w-full rounded-xl"
              >
                {createTable.isPending ? "Adding..." : "Add Table & Generate QR"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {!tables || tables.length === 0 ? (
        <div className="bg-white border-2 border-dashed border-border/60 rounded-3xl p-12 text-center flex flex-col items-center">
          <div className="w-20 h-20 bg-primary/5 rounded-2xl flex items-center justify-center mb-4">
            <QrCode className="w-10 h-10 text-primary/40" />
          </div>
          <h3 className="text-xl font-semibold mb-2">No tables yet</h3>
          <p className="text-muted-foreground mb-6 max-w-sm text-sm leading-relaxed">
            Add your first table to generate a QR code. Customers scan it to leave a review directly from their phone.
          </p>
          <Button onClick={() => setIsOpen(true)} className="rounded-xl gap-2">
            <Plus className="w-4 h-4" /> Add First Table
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {tables.map((table: any) => (
            <TableCard
              key={table.id}
              table={table}
              restaurantId={restaurantId}
              origin={origin}
            />
          ))}
        </div>
      )}
    </div>
  );
}
