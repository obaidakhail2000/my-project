import { useState } from "react";
import { useTables, useCreateTable, useDeleteTable } from "@/hooks/use-tables";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { QRCodeCanvas } from "qrcode.react";
import { Plus, Download, Trash2, QrCode } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

export default function Tables() {
  const { data: tables, isLoading } = useTables();
  const createTable = useCreateTable();
  const deleteTable = useDeleteTable();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [tableNumber, setTableNumber] = useState("");

  const handleCreate = async () => {
    if (!tableNumber.trim()) return;
    try {
      await createTable.mutateAsync({ tableNumber });
      setIsOpen(false);
      setTableNumber("");
      toast({ title: "Table added successfully!" });
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    }
  };

  const handleDownload = (id: number, number: string) => {
    const canvas = document.getElementById(`qr-${id}`) as HTMLCanvasElement;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.download = `table-${number}-qr.png`;
    link.href = url;
    link.click();
  };

  if (isLoading) {
    return (
      <div className="p-8 max-w-7xl mx-auto">
        <Skeleton className="h-10 w-48 mb-8" />
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-64 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  const origin = typeof window !== "undefined" ? window.location.origin : "";

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Tables & QR Codes</h1>
          <p className="text-muted-foreground mt-1">Manage your dining tables and generate unique review QR codes.</p>
        </div>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90 text-white rounded-xl shadow-lg shadow-primary/20">
              <Plus className="w-5 h-5 mr-2" /> Add Table
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md rounded-2xl border-0 shadow-2xl">
            <DialogHeader>
              <DialogTitle className="font-display text-xl">Add New Table</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="tableNumber">Table Number / Name</Label>
                <Input 
                  id="tableNumber" 
                  value={tableNumber} 
                  onChange={(e) => setTableNumber(e.target.value)}
                  placeholder="e.g. 12, Patio-1, Bar-3" 
                  className="rounded-xl border-border/50 focus-visible:ring-primary/20"
                />
              </div>
            </div>
            <DialogFooter>
              <Button 
                onClick={handleCreate} 
                disabled={createTable.isPending || !tableNumber.trim()}
                className="w-full bg-primary hover:bg-primary/90 rounded-xl"
              >
                {createTable.isPending ? "Adding..." : "Add Table"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {tables?.length === 0 ? (
        <div className="bg-white border-2 border-dashed border-border rounded-3xl p-12 text-center flex flex-col items-center">
          <QrCode className="w-16 h-16 text-muted-foreground mb-4 opacity-50" />
          <h3 className="text-xl font-semibold mb-2">No tables added yet</h3>
          <p className="text-muted-foreground mb-6">Add your first table to generate a QR code for reviews.</p>
          <Button onClick={() => setIsOpen(true)} variant="outline" className="rounded-xl">
            Add First Table
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {tables?.map((table) => {
            const qrUrl = `${origin}/review/${table.id}`;
            return (
              <Card key={table.id} className="border-0 shadow-soft overflow-hidden hover-elevate">
                <div className="bg-gradient-to-br from-primary/5 to-accent/5 p-6 flex justify-center border-b border-border/50">
                  <div className="bg-white p-4 rounded-2xl shadow-sm">
                    <QRCodeCanvas 
                      id={`qr-${table.id}`} 
                      value={qrUrl} 
                      size={140}
                      level="H"
                      fgColor="hsl(var(--foreground))"
                    />
                  </div>
                </div>
                <CardContent className="p-4 pt-5 text-center">
                  <h3 className="font-display font-bold text-xl text-foreground">Table {table.tableNumber}</h3>
                  <p className="text-xs text-muted-foreground mt-1 truncate px-2">{qrUrl}</p>
                </CardContent>
                <CardFooter className="p-4 pt-0 gap-2">
                  <Button 
                    variant="secondary" 
                    className="w-full rounded-xl bg-primary/10 text-primary hover:bg-primary/20"
                    onClick={() => handleDownload(table.id, table.tableNumber)}
                  >
                    <Download className="w-4 h-4 mr-2" /> Print
                  </Button>
                  <Button 
                    variant="outline" 
                    size="icon"
                    className="rounded-xl shrink-0 text-destructive border-destructive/20 hover:bg-destructive/10"
                    onClick={() => {
                      if(confirm('Delete this table?')) deleteTable.mutate(table.id);
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
