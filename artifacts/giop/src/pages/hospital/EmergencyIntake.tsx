import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertTriangle, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListEmergencyIntakes,
  useCreateEmergencyIntake,
  useUpdateEmergencyIntake,
  getListEmergencyIntakesQueryKey,
} from "@workspace/api-client-react";
import type { EmergencyIntake } from "@workspace/api-client-react";

const severityColors: Record<string, string> = {
  critical: "bg-red-100 border-red-300 text-red-800",
  serious: "bg-orange-100 border-orange-300 text-orange-800",
  moderate: "bg-yellow-100 border-yellow-300 text-yellow-800",
  stable: "bg-green-100 border-green-300 text-green-800",
};

const statusBadge: Record<string, string> = {
  waiting: "destructive",
  in_treatment: "default",
  admitted: "secondary",
  discharged: "outline",
};

const EMERGENCY_TYPES = [
  "Cardiac Arrest",
  "Stroke",
  "Trauma / Accident",
  "Respiratory Distress",
  "Poisoning / Overdose",
  "Severe Burns",
  "Fracture",
  "High Fever",
  "Unconscious / Fainting",
  "Allergic Reaction",
  "Childbirth Emergency",
  "Other",
];

type NewIntakeForm = {
  patientName: string;
  patientAge: string;
  patientPhone: string;
  emergencyType: string;
  severity: string;
  triageNotes: string;
};

export function EmergencyIntake() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("waiting");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<NewIntakeForm>({
    patientName: "",
    patientAge: "",
    patientPhone: "",
    emergencyType: "",
    severity: "moderate",
    triageNotes: "",
  });

  type EmgStatus = "waiting" | "in_treatment" | "admitted" | "discharged";
  const emgStatus = (statusFilter || undefined) as EmgStatus | undefined;
  const { data: intakes, isLoading } = useListEmergencyIntakes(
    { status: emgStatus },
    { query: { queryKey: getListEmergencyIntakesQueryKey({ status: emgStatus }) } }
  );

  const invalidate = () => {
    (["waiting", "in_treatment", "admitted", "discharged", ""] as const).forEach((s) =>
      qc.invalidateQueries({ queryKey: getListEmergencyIntakesQueryKey({ status: (s || undefined) as EmgStatus | undefined }) })
    );
  };

  const create = useCreateEmergencyIntake({
    mutation: {
      onSuccess: () => {
        toast({ title: "Emergency intake registered" });
        invalidate();
        setShowForm(false);
        setForm({ patientName: "", patientAge: "", patientPhone: "", emergencyType: "", severity: "moderate", triageNotes: "" });
      },
      onError: () => toast({ title: "Failed to register emergency intake", variant: "destructive" }),
    },
  });

  const updateStatus = useUpdateEmergencyIntake({
    mutation: {
      onSuccess: () => { toast({ title: "Status updated" }); invalidate(); },
      onError: () => toast({ title: "Failed to update status", variant: "destructive" }),
    },
  });

  const handleCreate = () => {
    if (!form.patientName.trim() || !form.emergencyType || !form.severity) {
      toast({ title: "Fill required fields", variant: "destructive" });
      return;
    }
    create.mutate({
      data: {
        patientName: form.patientName.trim(),
        patientAge: form.patientAge ? parseInt(form.patientAge, 10) : undefined,
        patientPhone: form.patientPhone || undefined,
        emergencyType: form.emergencyType,
        severity: form.severity as any,
        triageNotes: form.triageNotes || undefined,
      },
    });
  };

  const nextStatus: Record<string, string> = {
    waiting: "in_treatment",
    in_treatment: "admitted",
    admitted: "discharged",
  };

  const nextLabel: Record<string, string> = {
    waiting: "Start Treatment",
    in_treatment: "Admit Patient",
    admitted: "Discharge",
  };

  if (isLoading) return <div className="flex items-center justify-center h-64 text-slate-500">Loading…</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Emergency Intake</h2>
          <p className="text-slate-500 text-sm mt-1">{intakes?.length ?? 0} records</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} className="bg-red-600 hover:bg-red-700">
          <Plus className="h-4 w-4 mr-2" /> Register Emergency
        </Button>
      </div>

      {/* New intake form */}
      {showForm && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-800 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" /> New Emergency Intake
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Patient Name *</Label>
                <Input value={form.patientName} onChange={(e) => setForm({ ...form, patientName: e.target.value })} placeholder="Full name" />
              </div>
              <div className="space-y-2">
                <Label>Age</Label>
                <Input type="number" value={form.patientAge} onChange={(e) => setForm({ ...form, patientAge: e.target.value })} placeholder="Years" />
              </div>
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input value={form.patientPhone} onChange={(e) => setForm({ ...form, patientPhone: e.target.value })} placeholder="Contact number" />
              </div>
              <div className="space-y-2">
                <Label>Emergency Type *</Label>
                <Select value={form.emergencyType} onValueChange={(v) => setForm({ ...form, emergencyType: v })}>
                  <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                  <SelectContent>
                    {EMERGENCY_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Severity *</Label>
                <Select value={form.severity} onValueChange={(v) => setForm({ ...form, severity: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["critical", "serious", "moderate", "stable"].map((s) => (
                      <SelectItem key={s} value={s} className="capitalize">{s.charAt(0).toUpperCase() + s.slice(1)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>Triage Notes</Label>
                <Textarea value={form.triageNotes} onChange={(e) => setForm({ ...form, triageNotes: e.target.value })} placeholder="Initial assessment notes" rows={2} />
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <Button onClick={handleCreate} disabled={create.isPending} className="bg-red-600 hover:bg-red-700">
                {create.isPending ? "Registering…" : "Register Emergency"}
              </Button>
              <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {["waiting", "in_treatment", "admitted", "discharged", ""].map((s) => (
          <Button
            key={s}
            variant={statusFilter === s ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter(s)}
            className={statusFilter === s ? "bg-red-600 hover:bg-red-700" : ""}
          >
            {s === "" ? "All" : s === "in_treatment" ? "In Treatment" : s.charAt(0).toUpperCase() + s.slice(1)}
          </Button>
        ))}
      </div>

      {!intakes || intakes.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-slate-400">
            <AlertTriangle className="h-10 w-10 mb-3 opacity-50" />
            <p className="font-medium">No emergency records</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {intakes.map((intake) => (
            <Card key={intake.id} className={`border ${severityColors[intake.severity] ?? ""}`}>
              <CardContent className="pt-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-slate-900">{intake.patientName}</h3>
                      {intake.patientAge && <span className="text-xs text-slate-500">Age {intake.patientAge}</span>}
                      <Badge variant={statusBadge[intake.status] as any} className="text-xs capitalize">
                        {intake.status === "in_treatment" ? "In Treatment" : intake.status}
                      </Badge>
                      <Badge variant="outline" className="text-xs capitalize font-semibold">
                        {intake.severity}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-700 mt-1">{intake.emergencyType}</p>
                    {intake.triageNotes && <p className="text-xs text-slate-500 mt-1 italic">{intake.triageNotes}</p>}
                    {intake.patientPhone && <p className="text-xs text-slate-500 mt-0.5">📞 {intake.patientPhone}</p>}
                    <p className="text-xs text-slate-400 mt-1">
                      {new Date(intake.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                    </p>
                  </div>
                  {nextStatus[intake.status] && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="shrink-0"
                      onClick={() =>
                        updateStatus.mutate({
                          id: intake.id,
                          data: { status: nextStatus[intake.status] as any },
                        })
                      }
                    >
                      {nextLabel[intake.status]}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
