import React, { useState } from "react";
import { useListAppointments, useBookAppointment, useCancelAppointment, getListAppointmentsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export function Appointments() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: appointments, isLoading } = useListAppointments();
  const bookAppointment = useBookAppointment();
  const cancelAppointment = useCancelAppointment();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    doctorName: "",
    specialty: "",
    appointmentDate: "",
    appointmentTime: "",
    notes: ""
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "confirmed": return "bg-green-100 text-green-800";
      case "cancelled": return "bg-red-100 text-red-800";
      case "completed": return "bg-slate-100 text-slate-800";
      default: return "bg-slate-100 text-slate-800";
    }
  };

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    bookAppointment.mutate({ data: formData }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListAppointmentsQueryKey() });
        setIsDialogOpen(false);
        setFormData({ doctorName: "", specialty: "", appointmentDate: "", appointmentTime: "", notes: "" });
        toast({ title: "Appointment booked successfully" });
      },
      onError: (err) => {
        toast({ title: "Failed to book appointment", variant: "destructive" });
      }
    });
  };

  const handleCancel = (id: number) => {
    if (confirm("Are you sure you want to cancel this appointment?")) {
      cancelAppointment.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListAppointmentsQueryKey() });
          toast({ title: "Appointment cancelled" });
        }
      });
    }
  };

  if (isLoading) return <Skeleton className="h-64 w-full" />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">Appointments</h2>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>Book Appointment</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Book an Appointment</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleBook} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="doctorName">Doctor Name</Label>
                <Input id="doctorName" required value={formData.doctorName} onChange={(e) => setFormData({...formData, doctorName: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="specialty">Specialty</Label>
                <Input id="specialty" required value={formData.specialty} onChange={(e) => setFormData({...formData, specialty: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date">Date</Label>
                  <Input id="date" type="date" required value={formData.appointmentDate} onChange={(e) => setFormData({...formData, appointmentDate: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="time">Time</Label>
                  <Input id="time" type="time" required value={formData.appointmentTime} onChange={(e) => setFormData({...formData, appointmentTime: e.target.value})} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea id="notes" value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} />
              </div>
              <Button type="submit" className="w-full" disabled={bookAppointment.isPending}>
                {bookAppointment.isPending ? "Booking..." : "Confirm Booking"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {(!appointments || appointments.length === 0) ? (
        <div className="text-center py-12 text-slate-500 border rounded-lg border-dashed">
          No appointments found.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {appointments.map((apt) => (
            <Card key={apt.id}>
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">{apt.doctorName}</CardTitle>
                    <p className="text-sm text-muted-foreground">{apt.specialty}</p>
                  </div>
                  <Badge variant="outline" className={`capitalize ${getStatusColor(apt.status)}`}>
                    {apt.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="mt-2 space-y-2">
                  <div className="flex items-center text-sm text-slate-600">
                    <span className="font-medium mr-2">Date:</span>
                    {new Date(apt.appointmentDate).toLocaleDateString()} at {apt.appointmentTime}
                  </div>
                  {apt.notes && (
                    <div className="text-sm text-slate-600">
                      <span className="font-medium block">Notes:</span>
                      <p className="mt-1 line-clamp-2">{apt.notes}</p>
                    </div>
                  )}
                  {(apt.status === "pending" || apt.status === "confirmed") && (
                    <Button 
                      variant="destructive" 
                      size="sm" 
                      className="w-full mt-4" 
                      onClick={() => handleCancel(apt.id)}
                      disabled={cancelAppointment.isPending}
                    >
                      Cancel Appointment
                    </Button>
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
