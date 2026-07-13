import React, { useState } from "react";
import { useSearchPatients, useGetPatientFullRecord, getGetPatientFullRecordQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, User, ChevronRight, ArrowLeft, Pill, Thermometer, FileText, Calendar } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

export function DoctorPatients() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedPatientId, setSelectedPatientId] = useState<number | null>(null);

  const { data: patients, isLoading } = useSearchPatients(debouncedSearch ? { search: debouncedSearch } : {});

  const { data: record, isLoading: loadingRecord } = useGetPatientFullRecord(selectedPatientId ?? 0, {
    query: {
      queryKey: getGetPatientFullRecordQueryKey(selectedPatientId ?? 0),
      enabled: selectedPatientId !== null,
    }
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setDebouncedSearch(search);
  };

  const statusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "confirmed": return "bg-green-100 text-green-800";
      case "active": return "bg-green-100 text-green-800";
      case "cancelled": return "bg-red-100 text-red-800";
      case "completed": return "bg-slate-100 text-slate-700";
      default: return "bg-slate-100 text-slate-700";
    }
  };

  if (selectedPatientId !== null) {
    if (loadingRecord) return <Skeleton className="h-96 w-full" />;
    if (!record) return (
      <div className="text-center py-12 text-slate-500">
        <p>Patient record not found</p>
        <Button variant="outline" className="mt-4" onClick={() => setSelectedPatientId(null)}>Back</Button>
      </div>
    );

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => setSelectedPatientId(null)}>
            <ArrowLeft className="h-4 w-4 mr-1" /> Back
          </Button>
          <h2 className="text-2xl font-bold">Patient: {record.patient.name}</h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-3 bg-blue-50 rounded-lg">
            <p className="text-xs text-blue-600 font-medium">Email</p>
            <p className="text-sm font-medium truncate">{record.patient.email}</p>
          </div>
          {record.patient.phone && (
            <div className="p-3 bg-green-50 rounded-lg">
              <p className="text-xs text-green-600 font-medium">Phone</p>
              <p className="text-sm font-medium">{record.patient.phone}</p>
            </div>
          )}
          {record.patient.bloodType && (
            <div className="p-3 bg-red-50 rounded-lg">
              <p className="text-xs text-red-600 font-medium">Blood Type</p>
              <p className="text-sm font-bold">{record.patient.bloodType}</p>
            </div>
          )}
          {record.patient.dateOfBirth && (
            <div className="p-3 bg-purple-50 rounded-lg">
              <p className="text-xs text-purple-600 font-medium">Date of Birth</p>
              <p className="text-sm font-medium">{record.patient.dateOfBirth}</p>
            </div>
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Calendar className="h-4 w-4 text-blue-600" /> Appointments ({record.appointments.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {record.appointments.length === 0 ? <p className="text-sm text-slate-500">None</p> : (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {record.appointments.slice(0, 5).map(apt => (
                    <div key={apt.id} className="flex items-center justify-between text-sm p-2 rounded border border-slate-100">
                      <div>
                        <p className="font-medium">{apt.specialty}</p>
                        <p className="text-xs text-slate-500">{apt.appointmentDate} {apt.appointmentTime}</p>
                      </div>
                      <Badge variant="outline" className={`text-xs capitalize ${statusColor(apt.status)}`}>{apt.status}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Pill className="h-4 w-4 text-green-600" /> Prescriptions ({record.prescriptions.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {record.prescriptions.length === 0 ? <p className="text-sm text-slate-500">None</p> : (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {record.prescriptions.slice(0, 5).map(rx => (
                    <div key={rx.id} className="p-2 rounded border border-slate-100">
                      <p className="text-sm font-medium">{rx.medication}</p>
                      <p className="text-xs text-slate-500">{rx.dosage} · {rx.frequency}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Thermometer className="h-4 w-4 text-orange-600" /> Lab Reports ({record.labReports.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {record.labReports.length === 0 ? <p className="text-sm text-slate-500">None</p> : (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {record.labReports.slice(0, 5).map(lr => (
                    <div key={lr.id} className="flex items-center justify-between p-2 rounded border border-slate-100">
                      <div>
                        <p className="text-sm font-medium">{lr.testName}</p>
                        <p className="text-xs text-slate-500">{lr.reportDate}</p>
                      </div>
                      <Badge variant="outline" className={`text-xs capitalize ${statusColor(lr.status)}`}>{lr.status}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <FileText className="h-4 w-4 text-indigo-600" /> Medical History ({record.medicalHistory.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {record.medicalHistory.length === 0 ? <p className="text-sm text-slate-500">None</p> : (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {record.medicalHistory.slice(0, 5).map(mh => (
                    <div key={mh.id} className="p-2 rounded border border-slate-100">
                      <p className="text-sm font-medium">{mh.condition}</p>
                      <p className="text-xs text-slate-500">{mh.diagnosisDate} · {mh.status}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">Patients</h2>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search by name or patient ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button type="submit" variant="outline">Search</Button>
        {debouncedSearch && (
          <Button type="button" variant="ghost" onClick={() => { setSearch(""); setDebouncedSearch(""); }}>
            Clear
          </Button>
        )}
      </form>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
        </div>
      ) : !patients || patients.length === 0 ? (
        <div className="text-center py-12 text-slate-500 border rounded-lg border-dashed">
          <User className="h-8 w-8 mx-auto mb-2 text-slate-400" />
          <p>{debouncedSearch ? "No patients found" : "Search for a patient"}</p>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {patients.map(patient => (
            <button
              key={patient.id}
              onClick={() => setSelectedPatientId(patient.id)}
              className="flex items-center gap-4 p-4 rounded-lg border border-slate-200 bg-white hover:border-blue-300 hover:shadow-sm transition-all text-left"
            >
              <div className="h-10 w-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-lg shrink-0">
                {patient.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-slate-900">{patient.name}</p>
                <p className="text-sm text-slate-500 truncate">{patient.email}</p>
                <div className="flex gap-2 mt-1">
                  {patient.bloodType && <span className="text-xs bg-red-50 text-red-700 px-1.5 py-0.5 rounded">{patient.bloodType}</span>}
                  {patient.phone && <span className="text-xs text-slate-400">{patient.phone}</span>}
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
