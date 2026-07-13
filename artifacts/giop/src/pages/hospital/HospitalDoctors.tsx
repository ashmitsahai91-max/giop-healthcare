import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Plus, UserX, Stethoscope } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListHospitalDoctors,
  useAssignDoctorToHospital,
  useRemoveHospitalDoctor,
  getListHospitalDoctorsQueryKey,
} from "@workspace/api-client-react";

export function HospitalDoctors() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [doctorId, setDoctorId] = useState("");
  const [department, setDepartment] = useState("");
  const [designation, setDesignation] = useState("");

  const { data: doctors, isLoading } = useListHospitalDoctors({
    query: { queryKey: getListHospitalDoctorsQueryKey() },
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: getListHospitalDoctorsQueryKey() });

  const assign = useAssignDoctorToHospital({
    mutation: {
      onSuccess: () => {
        toast({ title: "Doctor assigned to hospital" });
        invalidate();
        setSheetOpen(false);
        setDoctorId("");
        setDepartment("");
        setDesignation("");
      },
      onError: () => toast({ title: "Failed to assign doctor", variant: "destructive" }),
    },
  });

  const remove = useRemoveHospitalDoctor({
    mutation: {
      onSuccess: () => { toast({ title: "Doctor removed from hospital" }); invalidate(); },
      onError: () => toast({ title: "Failed to remove doctor", variant: "destructive" }),
    },
  });

  const handleAssign = () => {
    const id = parseInt(doctorId, 10);
    if (!id) { toast({ title: "Enter a valid doctor ID", variant: "destructive" }); return; }
    assign.mutate({ data: { doctorId: id, department: department || undefined, designation: designation || undefined } });
  };

  if (isLoading) return <div className="flex items-center justify-center h-64 text-slate-500">Loading…</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Hospital Doctors</h2>
          <p className="text-slate-500 text-sm mt-1">{doctors?.length ?? 0} doctors on staff</p>
        </div>
        <Button onClick={() => setSheetOpen(true)} className="bg-teal-600 hover:bg-teal-700">
          <Plus className="h-4 w-4 mr-2" /> Assign Doctor
        </Button>
      </div>

      {!doctors || doctors.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-slate-400">
            <Stethoscope className="h-10 w-10 mb-3 opacity-50" />
            <p className="font-medium">No doctors assigned yet</p>
            <p className="text-sm">Assign doctors to your hospital to manage appointments</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {doctors.map((doc) => (
            <Card key={doc.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <CardTitle className="text-base">{doc.doctorName}</CardTitle>
                    <p className="text-xs text-slate-500 mt-0.5">{doc.doctorEmail}</p>
                  </div>
                  <Badge variant="outline" className="text-xs shrink-0">ID #{doc.doctorId}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-1 text-sm text-slate-600 mb-3">
                  {doc.specialization && <p><span className="text-slate-400">Specialization:</span> {doc.specialization}</p>}
                  {doc.department && <p><span className="text-slate-400">Department:</span> {doc.department}</p>}
                  {doc.designation && <p><span className="text-slate-400">Designation:</span> {doc.designation}</p>}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => remove.mutate({ id: doc.id })}
                  className="w-full text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <UserX className="h-3.5 w-3.5 mr-1.5" /> Remove from Hospital
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Assign Doctor</SheetTitle>
          </SheetHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>Doctor User ID *</Label>
              <Input
                type="number"
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                placeholder="Enter the doctor's user ID"
              />
              <p className="text-xs text-slate-500">The doctor must already be registered in the system with role "doctor".</p>
            </div>
            <div className="space-y-2">
              <Label>Department</Label>
              <Input value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="e.g. Cardiology" />
            </div>
            <div className="space-y-2">
              <Label>Designation</Label>
              <Input value={designation} onChange={(e) => setDesignation(e.target.value)} placeholder="e.g. Senior Consultant" />
            </div>
            <div className="flex gap-2 pt-2">
              <Button onClick={handleAssign} disabled={assign.isPending || !doctorId} className="flex-1">
                {assign.isPending ? "Assigning…" : "Assign Doctor"}
              </Button>
              <Button variant="outline" onClick={() => setSheetOpen(false)}>Cancel</Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
