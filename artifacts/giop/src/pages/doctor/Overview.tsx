import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Users, Stethoscope, FileText, Clock, CheckCircle2 } from "lucide-react";
import { useListDoctorAppointments, useGetDoctorProfile, useSearchPatients } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export function DoctorOverview() {
  const today = new Date().toISOString().split("T")[0];
  const { data: todayApts, isLoading: loadingApts } = useListDoctorAppointments({ date: "today" });
  const { data: allApts } = useListDoctorAppointments({});
  const { data: profile } = useGetDoctorProfile();
  const { data: patients } = useSearchPatients({});

  const pendingCount = allApts?.filter(a => a.status === "pending").length || 0;
  const completedToday = todayApts?.filter(a => a.status === "completed").length || 0;
  const confirmedToday = todayApts?.filter(a => a.status === "confirmed").length || 0;

  const statusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "confirmed": return "bg-green-100 text-green-800";
      case "cancelled": return "bg-red-100 text-red-800";
      case "completed": return "bg-slate-100 text-slate-700";
      default: return "bg-slate-100 text-slate-700";
    }
  };

  if (loadingApts) return (
    <div className="space-y-6">
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-64 w-full" />
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Good morning, Dr. {profile?.name?.split(" ")[0] || "Doctor"}</h2>
        <p className="text-slate-500 mt-1">{new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Today's Appointments</CardTitle>
            <Calendar className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todayApts?.length || 0}</div>
            <p className="text-xs text-slate-500">{confirmedToday} confirmed, {completedToday} done</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingCount}</div>
            <p className="text-xs text-slate-500">Awaiting confirmation</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Patients</CardTitle>
            <Users className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{patients?.length || 0}</div>
            <p className="text-xs text-slate-500">Registered patients</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Specialization</CardTitle>
            <Stethoscope className="h-4 w-4 text-indigo-600" />
          </CardHeader>
          <CardContent>
            <div className="text-sm font-bold truncate">{profile?.specialization || "—"}</div>
            <p className="text-xs text-slate-500">{profile?.hospitalName || "Not set"}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Today's Schedule</CardTitle>
        </CardHeader>
        <CardContent>
          {!todayApts || todayApts.length === 0 ? (
            <div className="text-center py-8 text-slate-500 border rounded-lg border-dashed">
              <Calendar className="h-8 w-8 mx-auto mb-2 text-slate-400" />
              <p className="text-sm">No appointments scheduled for today</p>
            </div>
          ) : (
            <div className="space-y-3">
              {todayApts
                .sort((a, b) => a.appointmentTime.localeCompare(b.appointmentTime))
                .map(apt => (
                <div key={apt.id} className="flex items-center gap-4 p-3 rounded-lg border border-slate-100 hover:bg-slate-50 transition-colors">
                  <div className="text-center min-w-[56px]">
                    <p className="text-sm font-bold text-slate-900">{apt.appointmentTime}</p>
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-slate-900">{apt.patientName}</p>
                    <p className="text-xs text-slate-500">{apt.specialty}</p>
                    {apt.notes && <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{apt.notes}</p>}
                  </div>
                  <Badge variant="outline" className={`capitalize text-xs ${statusColor(apt.status)}`}>
                    {apt.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
