import React, { useState } from "react";
import { useCreateDoctorPrescription, useSearchPatients, getSearchPatientsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Search, Pill, CheckCircle2 } from "lucide-react";

export function WritePrescription() {
  const { toast } = useToast();
  const createPrescription = useCreateDoctorPrescription();
  const [patientSearch, setPatientSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<{ id: number; name: string } | null>(null);
  const [success, setSuccess] = useState(false);

  const searchParams = debouncedSearch ? { search: debouncedSearch } : {};
  const { data: patients } = useSearchPatients(searchParams, {
    query: { queryKey: getSearchPatientsQueryKey(searchParams), enabled: debouncedSearch.length > 1 }
  });

  const [form, setForm] = useState({
    medication: "",
    dosage: "",
    frequency: "",
    startDate: new Date().toISOString().split("T")[0],
    endDate: "",
    notes: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient) { toast({ title: "Please select a patient", variant: "destructive" }); return; }

    createPrescription.mutate({
      data: {
        patientId: selectedPatient.id,
        medication: form.medication,
        dosage: form.dosage,
        frequency: form.frequency,
        startDate: form.startDate,
        endDate: form.endDate || undefined,
        notes: form.notes || undefined,
      }
    }, {
      onSuccess: () => {
        setSuccess(true);
        setForm({ medication: "", dosage: "", frequency: "", startDate: new Date().toISOString().split("T")[0], endDate: "", notes: "" });
        setSelectedPatient(null);
        setPatientSearch("");
        setTimeout(() => setSuccess(false), 4000);
        toast({ title: "Prescription created successfully" });
      },
      onError: () => {
        toast({ title: "Failed to create prescription", variant: "destructive" });
      }
    });
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <h2 className="text-2xl font-bold tracking-tight">Write Prescription</h2>

      {success && (
        <div className="flex items-center gap-2 p-4 bg-green-50 text-green-800 rounded-lg border border-green-200">
          <CheckCircle2 className="h-5 w-5" />
          <span>Prescription created and patient notified successfully!</span>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Search className="h-4 w-4" /> Select Patient
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {selectedPatient ? (
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <div>
                <p className="font-medium">{selectedPatient.name}</p>
                <p className="text-xs text-blue-600">ID: {selectedPatient.id}</p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => { setSelectedPatient(null); setPatientSearch(""); setDebouncedSearch(""); }}>
                Change
              </Button>
            </div>
          ) : (
            <>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input
                    placeholder="Search patient by name or ID..."
                    value={patientSearch}
                    onChange={(e) => setPatientSearch(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && setDebouncedSearch(patientSearch)}
                    className="pl-9"
                  />
                </div>
                <Button type="button" variant="outline" onClick={() => setDebouncedSearch(patientSearch)}>Search</Button>
              </div>
              {patients && patients.length > 0 && (
                <div className="border rounded-lg overflow-hidden max-h-40 overflow-y-auto">
                  {patients.map(p => (
                    <button key={p.id} className="w-full flex items-center gap-3 p-3 hover:bg-slate-50 transition-colors border-b last:border-0 text-left"
                      onClick={() => { setSelectedPatient({ id: p.id, name: p.name }); setDebouncedSearch(""); }}>
                      <div className="h-8 w-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm">
                        {p.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{p.name}</p>
                        <p className="text-xs text-slate-500">{p.email}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Pill className="h-4 w-4 text-green-600" /> Prescription Details
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="medication">Medication Name *</Label>
              <Input id="medication" required placeholder="e.g. Amoxicillin 500mg" value={form.medication}
                onChange={e => setForm({ ...form, medication: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="dosage">Dosage *</Label>
                <Input id="dosage" required placeholder="e.g. 500mg" value={form.dosage}
                  onChange={e => setForm({ ...form, dosage: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="frequency">Frequency *</Label>
                <Input id="frequency" required placeholder="e.g. Twice daily" value={form.frequency}
                  onChange={e => setForm({ ...form, frequency: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date *</Label>
                <Input id="startDate" type="date" required value={form.startDate}
                  onChange={e => setForm({ ...form, startDate: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">End Date</Label>
                <Input id="endDate" type="date" value={form.endDate}
                  onChange={e => setForm({ ...form, endDate: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" placeholder="Special instructions..." value={form.notes}
                onChange={e => setForm({ ...form, notes: e.target.value })} />
            </div>
            <Button type="submit" className="w-full" disabled={createPrescription.isPending || !selectedPatient}>
              {createPrescription.isPending ? "Creating..." : "Create Prescription"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
