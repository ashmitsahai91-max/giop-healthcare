import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Plus, UserCheck, LogOut, Stethoscope, Bed } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListAdmissions,
  useAdmitPatient,
  useUpdateAdmission,
  getListAdmissionsQueryKey,
} from "@workspace/api-client-react";
import type { PatientAdmission } from "@workspace/api-client-react";

const statusColors: Record<string, string> = {
  admitted: "default",
  discharged: "secondary",
  transferred: "outline",
};

const WARDS = ["General", "ICU", "Emergency", "Maternity", "Pediatric", "Surgical", "Private"];

export function Admissions() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>("admitted");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [assignSheet, setAssignSheet] = useState<PatientAdmission | null>(null);

  // Admit form state
  const [patientId, setPatientId] = useState("");
  const [ward, setWard] = useState("General");
  const [bedNumber, setBedNumber] = useState("");
  const [reason, setReason] = useState("");
  const [admissionDate, setAdmissionDate] = useState(new Date().toISOString().split("T")[0]);
  const [notes, setNotes] = useState("");
  const [doctorId, setDoctorId] = useState("");

  // Assign doctor state
  const [assignDoctorId, setAssignDoctorId] = useState("");

  type AdmStatus = "admitted" | "discharged" | "transferred";
  const admStatus = (statusFilter || undefined) as AdmStatus | undefined;
  const { data: admissions, isLoading } = useListAdmissions(
    { status: admStatus },
    { query: { queryKey: getListAdmissionsQueryKey({ status: admStatus }) } }
  );

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: getListAdmissionsQueryKey({ status: "admitted" as AdmStatus }) });
    qc.invalidateQueries({ queryKey: getListAdmissionsQueryKey({ status: "discharged" as AdmStatus }) });
    qc.invalidateQueries({ queryKey: getListAdmissionsQueryKey({}) });
  };

  const admit = useAdmitPatient({
    mutation: {
      onSuccess: () => {
        toast({ title: "Patient admitted successfully" });
        invalidate();
        setSheetOpen(false);
        setPatientId(""); setWard("General"); setBedNumber(""); setReason(""); setNotes(""); setDoctorId("");
      },
      onError: () => toast({ title: "Failed to admit patient", variant: "destructive" }),
    },
  });

  const updateAdmission = useUpdateAdmission({
    mutation: {
      onSuccess: () => { toast({ title: "Admission updated" }); invalidate(); setAssignSheet(null); },
      onError: () => toast({ title: "Failed to update admission", variant: "destructive" }),
    },
  });

  const handleAdmit = () => {
    const pid = parseInt(patientId, 10);
    if (!pid || !ward || !reason || !admissionDate) {
      toast({ title: "Fill all required fields", variant: "destructive" });
      return;
    }
    admit.mutate({
      data: {
        patientId: pid,
        ward,
        bedNumber: bedNumber || undefined,
        admissionReason: reason,
        admissionDate,
        doctorId: doctorId ? parseInt(doctorId, 10) : undefined,
        notes: notes || undefined,
      },
    });
  };

  const handleDischarge = (admission: PatientAdmission) => {
    updateAdmission.mutate({
      id: admission.id,
      data: {
        status: "discharged",
        dischargeDate: new Date().toISOString().split("T")[0],
      },
    });
  };

  const handleAssignDoctor = () => {
    if (!assignSheet || !assignDoctorId) return;
    updateAdmission.mutate({
      id: assignSheet.id,
      data: { doctorId: parseInt(assignDoctorId, 10) },
    });
  };

  if (isLoading) return <div className="flex items-center justify-center h-64 text-slate-500">Loading…</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Patient Admissions</h2>
          <p className="text-slate-500 text-sm mt-1">{admissions?.length ?? 0} records</p>
        </div>
        <Button onClick={() => setSheetOpen(true)} className="bg-teal-600 hover:bg-teal-700">
          <Plus className="h-4 w-4 mr-2" /> Admit Patient
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {["admitted", "discharged", "transferred", ""].map((s) => (
          <Button
            key={s}
            variant={statusFilter === s ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter(s)}
            className={statusFilter === s ? "bg-teal-600 hover:bg-teal-700" : ""}
          >
            {s === "" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
          </Button>
        ))}
      </div>

      {!admissions || admissions.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-slate-400">
            <Bed className="h-10 w-10 mb-3 opacity-50" />
            <p className="font-medium">No admissions found</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {admissions.map((adm) => (
            <Card key={adm.id}>
              <CardContent className="pt-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-slate-900">{adm.patientName}</h3>
                      {adm.patientBloodType && (
                        <Badge variant="outline" className="text-xs">{adm.patientBloodType}</Badge>
                      )}
                      <Badge variant={statusColors[adm.status] as any} className="text-xs capitalize">
                        {adm.status}
                      </Badge>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-slate-600">
                      <span><span className="text-slate-400">Ward:</span> {adm.ward}{adm.bedNumber ? ` · Bed ${adm.bedNumber}` : ""}</span>
                      <span><span className="text-slate-400">Admitted:</span> {adm.admissionDate}</span>
                      <span className="col-span-2"><span className="text-slate-400">Reason:</span> {adm.admissionReason}</span>
                      {adm.doctorName && <span><span className="text-slate-400">Doctor:</span> {adm.doctorName}</span>}
                      {adm.dischargeDate && <span><span className="text-slate-400">Discharged:</span> {adm.dischargeDate}</span>}
                    </div>
                    {adm.notes && <p className="mt-2 text-xs text-slate-500 italic">{adm.notes}</p>}
                  </div>
                  {adm.status === "admitted" && (
                    <div className="flex flex-col gap-2 shrink-0">
                      {!adm.doctorId && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => { setAssignSheet(adm); setAssignDoctorId(""); }}
                        >
                          <Stethoscope className="h-3.5 w-3.5 mr-1" /> Assign Doctor
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDischarge(adm)}
                        className="text-green-700 hover:text-green-800 hover:bg-green-50"
                      >
                        <LogOut className="h-3.5 w-3.5 mr-1" /> Discharge
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Admit Patient Sheet */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Admit Patient</SheetTitle>
          </SheetHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>Patient User ID *</Label>
              <Input type="number" value={patientId} onChange={(e) => setPatientId(e.target.value)} placeholder="Patient's user ID" />
            </div>
            <div className="space-y-2">
              <Label>Ward *</Label>
              <Select value={ward} onValueChange={setWard}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{WARDS.map((w) => <SelectItem key={w} value={w}>{w}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Bed Number</Label>
              <Input value={bedNumber} onChange={(e) => setBedNumber(e.target.value)} placeholder="e.g. G-12" />
            </div>
            <div className="space-y-2">
              <Label>Admission Reason *</Label>
              <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Primary reason for admission" rows={3} />
            </div>
            <div className="space-y-2">
              <Label>Admission Date *</Label>
              <Input type="date" value={admissionDate} onChange={(e) => setAdmissionDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Attending Doctor ID</Label>
              <Input type="number" value={doctorId} onChange={(e) => setDoctorId(e.target.value)} placeholder="Optional" />
            </div>
            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Additional notes" rows={2} />
            </div>
            <div className="flex gap-2 pt-2">
              <Button onClick={handleAdmit} disabled={admit.isPending} className="flex-1 bg-teal-600 hover:bg-teal-700">
                {admit.isPending ? "Admitting…" : "Admit Patient"}
              </Button>
              <Button variant="outline" onClick={() => setSheetOpen(false)}>Cancel</Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Assign Doctor Sheet */}
      <Sheet open={!!assignSheet} onOpenChange={(o) => { if (!o) setAssignSheet(null); }}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Assign Doctor — {assignSheet?.patientName}</SheetTitle>
          </SheetHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>Doctor User ID *</Label>
              <Input type="number" value={assignDoctorId} onChange={(e) => setAssignDoctorId(e.target.value)} placeholder="Doctor's user ID" />
            </div>
            <div className="flex gap-2 pt-2">
              <Button onClick={handleAssignDoctor} disabled={updateAdmission.isPending || !assignDoctorId} className="flex-1">
                {updateAdmission.isPending ? "Assigning…" : "Assign Doctor"}
              </Button>
              <Button variant="outline" onClick={() => setAssignSheet(null)}>Cancel</Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
