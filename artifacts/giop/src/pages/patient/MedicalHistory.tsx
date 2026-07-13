import React from "react";
import { useListMedicalHistory } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText } from "lucide-react";

export function MedicalHistory() {
  const { data: history, isLoading } = useListMedicalHistory();

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "active": return "bg-blue-100 text-blue-800";
      case "resolved": return "bg-green-100 text-green-800";
      default: return "bg-slate-100 text-slate-800";
    }
  };

  if (isLoading) return <Skeleton className="h-64 w-full" />;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">Medical History</h2>

      {(!history || history.length === 0) ? (
        <div className="text-center py-12 text-slate-500 border rounded-lg border-dashed">
          No medical records found.
        </div>
      ) : (
        <div className="space-y-4">
          {history.map((record) => (
            <Card key={record.id}>
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                      <FileText className="h-5 w-5 text-indigo-600" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{record.condition}</CardTitle>
                      <p className="text-sm text-muted-foreground">Diagnosed: {new Date(record.diagnosisDate).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className={`capitalize ${getStatusColor(record.status)}`}>
                    {record.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="mt-2 ml-13 pl-4 border-l-2 border-slate-100 space-y-3">
                  {record.doctorName && (
                    <div className="text-sm">
                      <span className="font-medium text-slate-700">Diagnosing Doctor: </span>
                      <span className="text-slate-600">{record.doctorName}</span>
                    </div>
                  )}
                  {record.treatment && (
                    <div className="text-sm">
                      <span className="font-medium text-slate-700 block mb-1">Treatment:</span>
                      <p className="text-slate-600 bg-slate-50 p-3 rounded-md">{record.treatment}</p>
                    </div>
                  )}
                  {record.notes && (
                    <div className="text-sm">
                      <span className="font-medium text-slate-700 block mb-1">Additional Notes:</span>
                      <p className="text-slate-600">{record.notes}</p>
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
