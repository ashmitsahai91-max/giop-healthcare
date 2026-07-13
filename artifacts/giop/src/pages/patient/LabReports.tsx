import React from "react";
import { useListLabReports } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Thermometer } from "lucide-react";

export function LabReports() {
  const { data: reports, isLoading } = useListLabReports();

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "completed": return "bg-green-100 text-green-800";
      case "cancelled": return "bg-red-100 text-red-800";
      default: return "bg-slate-100 text-slate-800";
    }
  };

  if (isLoading) return <Skeleton className="h-64 w-full" />;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">Lab Reports</h2>

      {(!reports || reports.length === 0) ? (
        <div className="text-center py-12 text-slate-500 border rounded-lg border-dashed">
          No lab reports found.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reports.map((report) => (
            <Card key={report.id}>
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <Thermometer className="h-5 w-5 text-orange-500" />
                    <div>
                      <CardTitle className="text-lg">{report.testName}</CardTitle>
                      <p className="text-sm text-muted-foreground">{new Date(report.reportDate).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className={`capitalize ${getStatusColor(report.status)}`}>
                    {report.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="mt-4 space-y-2 text-sm text-slate-600">
                  <div className="flex justify-between border-b pb-2">
                    <span className="font-medium">Ordered by</span>
                    <span>{report.orderedBy}</span>
                  </div>
                  {report.status === "completed" && report.result && (
                    <div className="pt-2">
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-medium text-slate-900">Result</span>
                        <span className="font-bold text-slate-900">{report.result}</span>
                      </div>
                      {report.referenceRange && (
                        <div className="flex justify-between items-center text-xs text-slate-500">
                          <span>Reference Range</span>
                          <span>{report.referenceRange}</span>
                        </div>
                      )}
                    </div>
                  )}
                  {report.notes && (
                    <div className="pt-2 mt-2 border-t">
                      <span className="font-medium block text-xs uppercase text-slate-400">Notes</span>
                      <p className="mt-1">{report.notes}</p>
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
