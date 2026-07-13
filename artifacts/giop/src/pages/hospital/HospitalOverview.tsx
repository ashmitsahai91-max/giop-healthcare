import React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, Bed, Users, Building, Calendar, AlertTriangle, Heart, TrendingUp } from "lucide-react";
import {
  useGetHospitalAnalytics,
  useListAdmissions,
  useListEmergencyIntakes,
  getGetHospitalAnalyticsQueryKey,
  getListAdmissionsQueryKey,
  getListEmergencyIntakesQueryKey,
} from "@workspace/api-client-react";

function StatCard({
  title,
  value,
  sub,
  icon,
  color = "text-slate-600",
}: {
  title: string;
  value: string | number;
  sub?: string;
  icon: React.ReactNode;
  color?: string;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <div className={color}>{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
      </CardContent>
    </Card>
  );
}

const severityColor: Record<string, string> = {
  critical: "destructive",
  serious: "secondary",
  moderate: "outline",
  stable: "outline",
};

export function HospitalOverview() {
  const { data: analytics, isLoading } = useGetHospitalAnalytics({
    query: { queryKey: getGetHospitalAnalyticsQueryKey() },
  });

  const { data: admissions } = useListAdmissions(
    { status: "admitted" },
    { query: { queryKey: getListAdmissionsQueryKey({ status: "admitted" }) } }
  );

  const { data: emergencies } = useListEmergencyIntakes(
    { status: "waiting" },
    { query: { queryKey: getListEmergencyIntakesQueryKey({ status: "waiting" }) } }
  );

  if (isLoading) {
    return <div className="flex items-center justify-center h-64 text-slate-500">Loading analytics…</div>;
  }

  const a = analytics;
  const occupancyPct = a && a.totalBeds > 0 ? Math.round((a.currentAdmissions / a.totalBeds) * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Hospital Overview</h2>
        <p className="text-slate-500 text-sm mt-1">Live operations dashboard</p>
      </div>

      {/* Key Stats */}
      <div className="grid gap-4 md:grid-cols-4 sm:grid-cols-2">
        <StatCard
          title="Total Beds"
          value={a?.totalBeds ?? 0}
          sub={`${occupancyPct}% occupancy`}
          icon={<Bed className="h-4 w-4" />}
          color="text-blue-600"
        />
        <StatCard
          title="Available Beds"
          value={a?.availableBeds ?? 0}
          sub={`${a?.currentAdmissions ?? 0} admitted`}
          icon={<Building className="h-4 w-4" />}
          color="text-green-600"
        />
        <StatCard
          title="ICU Available"
          value={`${a?.availableIcuBeds ?? 0} / ${a?.totalIcuBeds ?? 0}`}
          sub="ICU beds"
          icon={<Heart className="h-4 w-4" />}
          color="text-red-600"
        />
        <StatCard
          title="Doctors on Staff"
          value={a?.totalDoctors ?? 0}
          sub={`${a?.totalDepartments ?? 0} departments`}
          icon={<Users className="h-4 w-4" />}
          color="text-indigo-600"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          title="Appointments Today"
          value={a?.appointmentsToday ?? 0}
          sub="Scheduled"
          icon={<Calendar className="h-4 w-4" />}
          color="text-purple-600"
        />
        <StatCard
          title="Emergencies Today"
          value={a?.emergenciesToday ?? 0}
          sub="Intakes registered"
          icon={<AlertTriangle className="h-4 w-4" />}
          color="text-orange-600"
        />
        <StatCard
          title="Total Admissions"
          value={a?.totalAdmissionsAllTime ?? 0}
          sub="All time"
          icon={<TrendingUp className="h-4 w-4" />}
          color="text-teal-600"
        />
      </div>

      {/* Current Admissions */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Current Admissions</CardTitle>
            <CardDescription>Patients currently admitted</CardDescription>
          </CardHeader>
          <CardContent>
            {!admissions || admissions.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-4">No current admissions</p>
            ) : (
              <div className="space-y-3">
                {admissions.slice(0, 5).map((a) => (
                  <div key={a.id} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                    <div>
                      <p className="font-medium text-sm text-slate-900">{a.patientName}</p>
                      <p className="text-xs text-slate-500">{a.ward} {a.bedNumber ? `· Bed ${a.bedNumber}` : ""}</p>
                    </div>
                    <div className="text-right">
                      {a.doctorName && <p className="text-xs text-slate-600">{a.doctorName}</p>}
                      <p className="text-xs text-slate-400">{a.admissionDate}</p>
                    </div>
                  </div>
                ))}
                {admissions.length > 5 && (
                  <p className="text-xs text-slate-400 text-center pt-1">+{admissions.length - 5} more</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Emergency Waiting</CardTitle>
            <CardDescription>Patients awaiting treatment</CardDescription>
          </CardHeader>
          <CardContent>
            {!emergencies || emergencies.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-4">No patients waiting</p>
            ) : (
              <div className="space-y-3">
                {emergencies.slice(0, 5).map((e) => (
                  <div key={e.id} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                    <div>
                      <p className="font-medium text-sm text-slate-900">{e.patientName}</p>
                      <p className="text-xs text-slate-500">{e.emergencyType}</p>
                    </div>
                    <Badge variant={severityColor[e.severity] as any} className="text-xs capitalize">
                      {e.severity}
                    </Badge>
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
