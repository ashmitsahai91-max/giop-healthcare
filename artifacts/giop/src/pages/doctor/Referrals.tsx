import React, { useState } from "react";
import { useListDoctorReferrals, useCreateReferral, useSearchPatients, getListDoctorReferralsQueryKey, getSearchPatientsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Search, ArrowRightCircle, Plus } from "lucide-react";

export function DoctorReferrals() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [patientSearch, setPatientSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<{ id: number; name: string } | null>(null);

  const { data: referrals, isLoading } = useListDoctorReferrals();
  const createReferral = useCreateReferral();
  const searchParams = debouncedSearch ? { search: debouncedSearch } : {};
  const { data: patients } = useSearchPatients(searchParams, {
    query: { queryKey: getSearchPatientsQueryKey(searchParams), enabled: debouncedSearch.length > 1 }
  });

  const [form, setForm] = useState({
    referredToName: "",
    referralType: "doctor" as "doctor" | "hospital",
    reason: "",
    notes: "",
  });

  const statusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "accepted": return "bg-green-100 text-green-800";
      case "completed": return "bg-slate-100 text-slate-700";
      case "cancelled": return "bg-red-100 text-red-800";
      default: return "bg-slate-100 text-slate-700";
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient) { toast({ title: "Please select a patient", variant: "destructive" }); return; }

    createReferral.mutate({
      data: {
        patientId: selectedPatient.id,
        referredToName: form.referredToName,
        referralType: form.referralType,
        reason: form.reason,
        notes: form.notes || undefined,
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListDoctorReferralsQueryKey() });
        setShowForm(false);
        setSelectedPatient(null);
        setPatientSearch("");
        setDebouncedSearch("");
        setForm({ referredToName: "", referralType: "doctor", reason: "", notes: "" });
        toast({ title: "Referral created successfully" });
      },
      onError: () => {
        toast({ title: "Failed to create referral", variant: "destructive" });
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">Referrals</h2>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4 mr-2" />
          New Referral
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Create Patient Referral</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Patient</Label>
              {selectedPatient ? (
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <p className="font-medium">{selectedPatient.name}</p>
                  <Button variant="ghost" size="sm" onClick={() => { setSelectedPatient(null); setPatientSearch(""); setDebouncedSearch(""); }}>
                    Change
                  </Button>
                </div>
              ) : (
                <>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <Input placeholder="Search patient..." value={patientSearch}
                        onChange={(e) => setPatientSearch(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && setDebouncedSearch(patientSearch)}
                        className="pl-9" />
                    </div>
                    <Button type="button" variant="outline" onClick={() => setDebouncedSearch(patientSearch)}>Search</Button>
                  </div>
                  {patients && patients.length > 0 && (
                    <div className="border rounded-lg overflow-hidden max-h-36 overflow-y-auto">
                      {patients.map(p => (
                        <button key={p.id} className="w-full flex items-center gap-3 p-2.5 hover:bg-slate-50 border-b last:border-0 text-left"
                          onClick={() => { setSelectedPatient({ id: p.id, name: p.name }); setDebouncedSearch(""); }}>
                          <div className="h-7 w-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">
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
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="referralType">Referral Type</Label>
                  <Select value={form.referralType} onValueChange={(v) => setForm({ ...form, referralType: v as "doctor" | "hospital" })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="doctor">Doctor</SelectItem>
                      <SelectItem value="hospital">Hospital</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="referredToName">Referred To *</Label>
                  <Input id="referredToName" required placeholder={form.referralType === "doctor" ? "Dr. Name / Specialty" : "Hospital Name"}
                    value={form.referredToName} onChange={e => setForm({ ...form, referredToName: e.target.value })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="reason">Reason *</Label>
                <Input id="reason" required placeholder="Reason for referral..."
                  value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea id="notes" placeholder="Additional information..."
                  value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={createReferral.isPending || !selectedPatient}>
                  {createReferral.isPending ? "Creating..." : "Create Referral"}
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {isLoading ? <Skeleton className="h-64 w-full" /> : !referrals || referrals.length === 0 ? (
        <div className="text-center py-12 text-slate-500 border rounded-lg border-dashed">
          <ArrowRightCircle className="h-8 w-8 mx-auto mb-2 text-slate-400" />
          <p>No referrals created yet</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {referrals.map(ref => (
            <Card key={ref.id} className="hover:shadow-sm transition-shadow">
              <CardContent className="pt-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-semibold">{ref.patientName}</p>
                    <p className="text-xs text-slate-500">→ {ref.referredToName}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <Badge variant="outline" className={`text-xs capitalize ${statusColor(ref.status)}`}>{ref.status}</Badge>
                    <Badge variant="outline" className="text-xs capitalize">{ref.referralType}</Badge>
                  </div>
                </div>
                <p className="text-sm text-slate-700">{ref.reason}</p>
                {ref.notes && <p className="text-xs text-slate-500 mt-1">{ref.notes}</p>}
                <p className="text-xs text-slate-400 mt-2">{new Date(ref.createdAt).toLocaleDateString("en-IN")}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
