import React from "react";
import { useListPrescriptions } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Pill } from "lucide-react";

export function Prescriptions() {
  const { data: prescriptions, isLoading } = useListPrescriptions();

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-100 text-green-800";
      case "completed": return "bg-slate-100 text-slate-800";
      case "cancelled": return "bg-red-100 text-red-800";
      default: return "bg-slate-100 text-slate-800";
    }
  };

  if (isLoading) return <Skeleton className="h-64 w-full" />;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">Prescriptions</h2>

      {(!prescriptions || prescriptions.length === 0) ? (
        <div className="text-center py-12 text-slate-500 border rounded-lg border-dashed">
          No prescriptions found.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {prescriptions.map((px) => (
            <Card key={px.id}>
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <Pill className="h-5 w-5 text-blue-500" />
                    <div>
                      <CardTitle className="text-lg">{px.medication}</CardTitle>
                      <p className="text-sm text-muted-foreground">{px.dosage} • {px.frequency}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className={`capitalize ${getStatusColor(px.status)}`}>
                    {px.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="mt-4 space-y-2 text-sm text-slate-600">
                  <div className="flex justify-between border-b pb-2">
                    <span className="font-medium">Prescribed by</span>
                    <span>{px.doctorName}</span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="font-medium">Start Date</span>
                    <span>{new Date(px.startDate).toLocaleDateString()}</span>
                  </div>
                  {px.endDate && (
                    <div className="flex justify-between border-b pb-2">
                      <span className="font-medium">End Date</span>
                      <span>{new Date(px.endDate).toLocaleDateString()}</span>
                    </div>
                  )}
                  {px.notes && (
                    <div className="pt-2">
                      <span className="font-medium block text-xs uppercase text-slate-400">Instructions</span>
                      <p className="mt-1">{px.notes}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
