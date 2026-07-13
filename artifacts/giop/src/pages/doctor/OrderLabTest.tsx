import React, { useState } from "react";
import { useOrderLabTest, useSearchPatients, getSearchPatientsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Search, Thermometer, CheckCircle2 } from "lucide-react";

const COMMON_TESTS = [
  "Complete Blood Count (CBC)",
  "Lipid Panel",
  "HbA1c (Glycated Hemoglobin)",
  "Thyroid Function Test (TFT)",
  "Liver Function Test (LFT)",
  "Kidney Function Test (KFT)",
  "Blood Glucose (Fasting)",
  "Urine Analysis",
  "ECG",
  "Chest X-Ray",
];

export function OrderLabTest() {
  const { toast } = useToast();
  const orderTest = useOrderLabTest();
  const [patientSearch, setPatientSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<{ id: number; name: string } | null>(null);
  const [testName, setTestName] = useState("");
  const [notes, setNotes] = useState("");
  const [success, setSuccess] = useState(false);

  const searchParams = debouncedSearch ? { search: debouncedSearch } : {};
  const { data: patients } = useSearchPatients(searchParams, {
    query: { queryKey: getSearchPatientsQueryKey(searchParams), enabled: debouncedSearch.length > 1 }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient) { toast({ title: "Please select a patient", variant: "destructive" }); return; }
    if (!testName) { toast({ title: "Please specify a test name", variant: "destructive" }); return; }

    orderTest.mutate({
      data: { patientId: selectedPatient.id, testName, notes: notes || undefined }
    }, {
      onSuccess: () => {
        setSuccess(true);
        setTestName("");
        setNotes("");
        setSelectedPatient(null);
        setPatientSearch("");
        setTimeout(() => setSuccess(false), 4000);
        toast({ title: "Lab test ordered successfully" });
      },
      onError: () => {
        toast({ title: "Failed to order lab test", variant: "destructive" });
      }
    });
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <h2 className="text-2xl font-bold tracking-tight">Order Lab Test</h2>

      {success && (
        <div className="flex items-center gap-2 p-4 bg-green-50 text-green-800 rounded-lg border border-green-200">
          <CheckCircle2 className="h-5 w-5" />
          <span>Lab test ordered and patient notified!</span>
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
                  <Input placeholder="Search patient by name or ID..." value={patientSearch}
                    onChange={(e) => setPatientSearch(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && setDebouncedSearch(patientSearch)}
                    className="pl-9" />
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
            <Thermometer className="h-4 w-4 text-orange-600" /> Test Details
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="testName">Test Name *</Label>
              <Input id="testName" required placeholder="e.g. Complete Blood Count" value={testName}
                onChange={e => setTestName(e.target.value)} />
            </div>
            <div className="flex flex-wrap gap-2">
              {COMMON_TESTS.map(test => (
                <button key={test} type="button"
                  className={`px-2.5 py-1 rounded-full text-xs border transition-colors ${testName === test ? "bg-blue-600 text-white border-blue-600" : "border-slate-200 hover:border-blue-300 text-slate-600 hover:text-blue-700"}`}
                  onClick={() => setTestName(test)}>
                  {test}
                </button>
              ))}
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Clinical Notes</Label>
              <Textarea id="notes" placeholder="Reason for test, clinical context..." value={notes}
                onChange={e => setNotes(e.target.value)} />
            </div>
            <Button type="submit" className="w-full" disabled={orderTest.isPending || !selectedPatient || !testName}>
              {orderTest.isPending ? "Ordering..." : "Order Lab Test"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
