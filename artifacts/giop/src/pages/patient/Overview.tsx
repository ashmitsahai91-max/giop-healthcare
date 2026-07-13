import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Pill, Thermometer, FileText, Activity } from "lucide-react";
import { useListAppointments, useListPrescriptions, useListLabReports, useListMedicalHistory, useListNotifications } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";

export function Overview() {
  const { data: appointments, isLoading: isLoadingAppointments } = useListAppointments();
  const { data: prescriptions, isLoading: isLoadingPrescriptions } = useListPrescriptions();
  const { data: labReports, isLoading: isLoadingLabReports } = useListLabReports();
  const { data: medicalHistory, isLoading: isLoadingMedicalHistory } = useListMedicalHistory();
  const { data: notifications, isLoading: isLoadingNotifications } = useListNotifications();

  if (isLoadingAppointments || isLoadingPrescriptions || isLoadingLabReports || isLoadingMedicalHistory || isLoadingNotifications) {
    return <div className="space-y-6"><Skeleton className="h-32 w-full" /><Skeleton className="h-64 w-full" /></div>;
  }

  const upcomingAppointments = appointments?.filter(a => a.status === "pending" || a.status === "confirmed") || [];
  const nextAppointment = upcomingAppointments.sort((a, b) => new Date(`${a.appointmentDate}T${a.appointmentTime}`).getTime() - new Date(`${b.appointmentDate}T${b.appointmentTime}`).getTime())[0];
  
  const activePrescriptions = prescriptions?.filter(p => p.status === "active") || [];
  const totalLabReports = labReports?.length || 0;
  const latestLabReport = labReports?.sort((a, b) => new Date(b.reportDate).getTime() - new Date(a.reportDate).getTime())[0];
  const totalMedicalRecords = medicalHistory?.length || 0;

  const recentNotifications = notifications?.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5) || [];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">Overview</h2>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Appointments</CardTitle>
            <Calendar className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingAppointments.length}</div>
            {nextAppointment ? (
              <p className="text-xs text-slate-500">Next: {new Date(nextAppointment.appointmentDate).toLocaleDateString()}</p>
            ) : (
              <p className="text-xs text-slate-500">No upcoming appointments</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Prescriptions</CardTitle>
            <Pill className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activePrescriptions.length}</div>
            <p className="text-xs text-slate-500">Currently taking</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Lab Reports</CardTitle>
            <Thermometer className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalLabReports}</div>
            {latestLabReport ? (
              <p className="text-xs text-slate-500">Latest: {latestLabReport.status}</p>
            ) : (
              <p className="text-xs text-slate-500">No reports</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Medical Records</CardTitle>
            <FileText className="h-4 w-4 text-indigo-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalMedicalRecords}</div>
            <p className="text-xs text-slate-500">Total records</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {recentNotifications.length > 0 ? (
            <div className="space-y-4">
              {recentNotifications.map((notif) => (
                <div key={notif.id} className="flex items-start gap-4 border-b pb-4 last:border-0 last:pb-0">
                  <Activity className="h-5 w-5 text-slate-400 mt-0.5" />
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium leading-none">{notif.title}</p>
                    <p className="text-sm text-slate-500">{notif.message}</p>
                    <p className="text-xs text-slate-400">{new Date(notif.createdAt).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-sm text-slate-500 text-center py-4">No recent activity</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
