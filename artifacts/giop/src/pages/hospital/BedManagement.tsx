import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Bed, Edit2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListHospitalBeds,
  useUpdateHospitalBeds,
  getListHospitalBedsQueryKey,
} from "@workspace/api-client-react";
import type { HospitalBed } from "@workspace/api-client-react";

const wardLabels: Record<string, string> = {
  general: "General Ward",
  icu: "Intensive Care Unit (ICU)",
  emergency: "Emergency",
  maternity: "Maternity",
  pediatric: "Pediatric",
  surgical: "Surgical",
};

const wardColors: Record<string, string> = {
  general: "bg-blue-50 border-blue-200",
  icu: "bg-red-50 border-red-200",
  emergency: "bg-orange-50 border-orange-200",
  maternity: "bg-pink-50 border-pink-200",
  pediatric: "bg-purple-50 border-purple-200",
  surgical: "bg-green-50 border-green-200",
};

const wardAccent: Record<string, string> = {
  general: "text-blue-700",
  icu: "text-red-700",
  emergency: "text-orange-700",
  maternity: "text-pink-700",
  pediatric: "text-purple-700",
  surgical: "text-green-700",
};

export function BedManagement() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [editing, setEditing] = useState<HospitalBed | null>(null);
  const [total, setTotal] = useState("");
  const [available, setAvailable] = useState("");

  const { data: beds, isLoading } = useListHospitalBeds({
    query: { queryKey: getListHospitalBedsQueryKey() },
  });

  const update = useUpdateHospitalBeds({
    mutation: {
      onSuccess: () => {
        toast({ title: "Bed availability updated" });
        qc.invalidateQueries({ queryKey: getListHospitalBedsQueryKey() });
        setEditing(null);
      },
      onError: () => toast({ title: "Failed to update beds", variant: "destructive" }),
    },
  });

  const openEdit = (bed: HospitalBed) => {
    setEditing(bed);
    setTotal(String(bed.total));
    setAvailable(String(bed.available));
  };

  const handleSave = () => {
    if (!editing) return;
    const t = parseInt(total, 10);
    const a = parseInt(available, 10);
    if (isNaN(t) || isNaN(a) || a > t) {
      toast({ title: "Available cannot exceed total", variant: "destructive" });
      return;
    }
    update.mutate({ wardType: editing.wardType, data: { total: t, available: a } });
  };

  const totalBeds = beds?.reduce((s, b) => s + b.total, 0) ?? 0;
  const totalAvail = beds?.reduce((s, b) => s + b.available, 0) ?? 0;
  const occupancyPct = totalBeds > 0 ? Math.round(((totalBeds - totalAvail) / totalBeds) * 100) : 0;

  if (isLoading) return <div className="flex items-center justify-center h-64 text-slate-500">Loading…</div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Bed Management</h2>
        <p className="text-slate-500 text-sm mt-1">
          {totalAvail} of {totalBeds} beds available · {occupancyPct}% occupancy
        </p>
      </div>

      {/* Summary bar */}
      <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
        <div
          className="bg-teal-600 h-3 rounded-full transition-all"
          style={{ width: `${occupancyPct}%` }}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {beds?.map((bed) => {
          const occPct = bed.total > 0 ? Math.round(((bed.total - bed.available) / bed.total) * 100) : 0;
          return (
            <Card key={bed.id} className={`border ${wardColors[bed.wardType] ?? "bg-slate-50"}`}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className={`text-sm font-semibold ${wardAccent[bed.wardType] ?? "text-slate-700"}`}>
                    {wardLabels[bed.wardType] ?? bed.wardType}
                  </CardTitle>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(bed)}>
                    <Edit2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-end gap-2 mb-3">
                  <span className="text-3xl font-bold text-slate-900">{bed.available}</span>
                  <span className="text-slate-500 text-sm mb-1">/ {bed.total} available</span>
                </div>
                <div className="w-full bg-white/60 rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-2 rounded-full transition-all ${occPct > 90 ? "bg-red-500" : occPct > 70 ? "bg-orange-400" : "bg-teal-500"}`}
                    style={{ width: `${occPct}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500 mt-1.5">{occPct}% occupied</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Sheet open={!!editing} onOpenChange={(o) => { if (!o) setEditing(null); }}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Update — {editing ? wardLabels[editing.wardType] : ""}</SheetTitle>
          </SheetHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>Total Beds</Label>
              <Input type="number" value={total} onChange={(e) => setTotal(e.target.value)} min="0" />
            </div>
            <div className="space-y-2">
              <Label>Available Beds</Label>
              <Input type="number" value={available} onChange={(e) => setAvailable(e.target.value)} min="0" />
            </div>
            <div className="flex gap-2 pt-2">
              <Button onClick={handleSave} disabled={update.isPending} className="flex-1">
                {update.isPending ? "Saving…" : "Save"}
              </Button>
              <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
