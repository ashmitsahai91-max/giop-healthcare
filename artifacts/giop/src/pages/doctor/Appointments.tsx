import React, { useState } from "react";
import { useListDoctorAppointments, useUpdateAppointmentStatus, getListDoctorAppointmentsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Calendar, Clock, User, Filter } from "lucide-react";

type StatusFilter = "all" | "pending" | "confirmed" | "completed" | "cancelled";

export function DoctorAppointments() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [dateFilter, setDateFilter] = useState<string>("");

  const queryParams: Record<string, string> = {};
  if (statusFilter !== "all") queryParams.status = statusFilter;
  if (dateFilter === "today") queryParams.date = "today";
  else if (dateFilter) queryParams.date = dateFilter;

  const { data: appointments, isLoading } = useListDoctorAppointments(queryParams);
  const updateStatus = useUpdateAppointmentStatus();

  const statusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "confirmed": return "bg-green-100 text-green-800";
      case "cancelled": return "bg-red-100 text-red-800";
      case "completed": return "bg-slate-100 text-slate-700";
      default: return "bg-slate-100 text-slate-700";
    }
  };

  const handleStatusChange = (aptId: number, newStatus: string) => {
    updateStatus.mutate({ id: aptId, data: { status: newStatus as any } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListDoctorAppointmentsQueryKey({}) });
        queryClient.invalidateQueries({ queryKey: getListDoctorAppointmentsQueryKey({ date: "today" }) });
        toast({ title: `Appointment ${newStatus}` });
      },
      onError: () => {
        toast({ title: "Failed to update status", variant: "destructive" });
      }
    });
  };

  if (isLoading) return <Skeleton className="h-64 w-full" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold tracking-tight">Appointments</h2>
        <div className="flex items-center gap-2 flex-wrap">
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as StatusFilter)}>
            <SelectTrigger className="w-36 h-9">
              <Filter className="h-3.5 w-3.5 mr-1" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="confirmed">Confirmed</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
          <Select value={dateFilter || "all"} onValueChange={(v) => setDateFilter(v === "all" ? "" : v)}>
            <SelectTrigger className="w-32 h-9">
              <Calendar className="h-3.5 w-3.5 mr-1" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Dates</SelectItem>
              <SelectItem value="today">Today</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {!appointments || appointments.length === 0 ? (
        <div className="text-center py-12 text-slate-500 border rounded-lg border-dashed">
          <Calendar className="h-8 w-8 mx-auto mb-2 text-slate-400" />
          <p>No appointments found</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {appointments.map(apt => (
            <Card key={apt.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-base flex items-center gap-2">
                      <User className="h-4 w-4 text-slate-400" />
                      {apt.patientName}
                    </CardTitle>
                    {apt.patientEmail && (
                      <p className="text-xs text-slate-500 mt-0.5 ml-6">{apt.patientEmail}</p>
                    )}
                  </div>
                  <Badge variant="outline" className={`capitalize ${statusColor(apt.status)}`}>
                    {apt.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{new Date(apt.appointmentDate).toLocaleDateString("en-IN")}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{apt.appointmentTime}</span>
                  </div>
                </div>
                <p className="text-xs text-slate-500 font-medium">{apt.specialty}</p>
                {apt.notes && <p className="text-xs text-slate-500 line-clamp-2">{apt.notes}</p>}
                {apt.status !== "completed" && apt.status !== "cancelled" && (
                  <div className="flex gap-2 pt-1">
                    {apt.status === "pending" && (
                      <Button size="sm" variant="outline" className="flex-1 text-green-700 border-green-200 hover:bg-green-50"
                        onClick={() => handleStatusChange(apt.id, "confirmed")}
                        disabled={updateStatus.isPending}>
                        Confirm
                      </Button>
                    )}
                    {(apt.status === "pending" || apt.status === "confirmed") && (
                      <Button size="sm" variant="outline" className="flex-1 text-blue-700 border-blue-200 hover:bg-blue-50"
                        onClick={() => handleStatusChange(apt.id, "completed")}
                        disabled={updateStatus.isPending}>
                        Complete
                      </Button>
                    )}
                    <Button size="sm" variant="outline" className="flex-1 text-red-600 border-red-200 hover:bg-red-50"
                      onClick={() => handleStatusChange(apt.id, "cancelled")}
                      disabled={updateStatus.isPending}>
                      Cancel
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
