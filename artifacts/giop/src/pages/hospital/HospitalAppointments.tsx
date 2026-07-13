import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Calendar, Clock, User, Stethoscope } from "lucide-react";
import {
  useListHospitalAppointments,
  getListHospitalAppointmentsQueryKey,
} from "@workspace/api-client-react";

const statusColors: Record<string, string> = {
  pending: "secondary",
  confirmed: "default",
  cancelled: "destructive",
  completed: "outline",
};

export function HospitalAppointments() {
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  type AptStatus = "pending" | "confirmed" | "cancelled" | "completed";
  const aptStatus = (statusFilter || undefined) as AptStatus | undefined;
  const { data: appointments, isLoading } = useListHospitalAppointments(
    { status: aptStatus, date: dateFilter || undefined },
    { query: { queryKey: getListHospitalAppointmentsQueryKey({ status: aptStatus, date: dateFilter || undefined }) } }
  );

  if (isLoading) return <div className="flex items-center justify-center h-64 text-slate-500">Loading…</div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Appointments</h2>
        <p className="text-slate-500 text-sm mt-1">{appointments?.length ?? 0} appointments</p>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap items-center">
        {["", "pending", "confirmed", "completed", "cancelled"].map((s) => (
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
        <Input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="w-44 h-9"
        />
        {dateFilter && <Button variant="ghost" size="sm" onClick={() => setDateFilter("")}>Clear date</Button>}
      </div>

      {!appointments || appointments.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-slate-400">
            <Calendar className="h-10 w-10 mb-3 opacity-50" />
            <p className="font-medium">No appointments found</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {appointments.map((apt) => (
            <Card key={apt.id} className="hover:shadow-sm transition-shadow">
              <CardContent className="pt-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-slate-900">{apt.patientName}</h3>
                      <Badge variant={statusColors[apt.status] as any} className="text-xs capitalize">
                        {apt.status}
                      </Badge>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-slate-600">
                      <span className="flex items-center gap-1">
                        <Stethoscope className="h-3.5 w-3.5 text-slate-400" /> {apt.doctorName}
                      </span>
                      <span className="flex items-center gap-1">
                        <User className="h-3.5 w-3.5 text-slate-400" /> {apt.specialty}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" /> {apt.appointmentDate}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-400" /> {apt.appointmentTime}
                      </span>
                    </div>
                    {apt.notes && <p className="mt-2 text-xs text-slate-500 italic">{apt.notes}</p>}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
