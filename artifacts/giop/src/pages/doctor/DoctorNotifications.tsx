import React from "react";
import { useListDoctorNotifications, useMarkAllDoctorNotificationsRead, useMarkDoctorNotificationRead, getListDoctorNotificationsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Bell, CheckCheck } from "lucide-react";

const typeColor = (type: string) => {
  switch (type) {
    case "appointment": return "bg-blue-100 text-blue-800";
    case "prescription": return "bg-green-100 text-green-800";
    case "lab_report": return "bg-orange-100 text-orange-800";
    case "sos": return "bg-red-100 text-red-800";
    default: return "bg-slate-100 text-slate-700";
  }
};

export function DoctorNotifications() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: notifications, isLoading } = useListDoctorNotifications();
  const markAllRead = useMarkAllDoctorNotificationsRead();
  const markOneRead = useMarkDoctorNotificationRead();

  const unreadCount = notifications?.filter(n => !n.isRead).length || 0;

  const handleMarkAllRead = () => {
    markAllRead.mutate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListDoctorNotificationsQueryKey() });
      }
    });
  };

  const handleMarkRead = (id: number) => {
    markOneRead.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListDoctorNotificationsQueryKey() });
      }
    });
  };

  if (isLoading) return <Skeleton className="h-64 w-full" />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold tracking-tight">Notifications</h2>
          {unreadCount > 0 && (
            <Badge className="bg-blue-600">{unreadCount} unread</Badge>
          )}
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={handleMarkAllRead} disabled={markAllRead.isPending}>
            <CheckCheck className="h-4 w-4 mr-2" />
            Mark all read
          </Button>
        )}
      </div>

      {!notifications || notifications.length === 0 ? (
        <div className="text-center py-12 text-slate-500 border rounded-lg border-dashed">
          <Bell className="h-8 w-8 mx-auto mb-2 text-slate-400" />
          <p>No notifications</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map(notif => (
            <Card key={notif.id} className={`transition-all ${!notif.isRead ? "border-blue-200 bg-blue-50/30" : ""}`}>
              <CardContent className="flex items-start gap-4 pt-4 pb-4">
                <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${!notif.isRead ? "bg-blue-500" : "bg-transparent"}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className={`text-sm font-medium ${!notif.isRead ? "text-slate-900" : "text-slate-700"}`}>
                        {notif.title}
                      </p>
                      <p className="text-sm text-slate-600 mt-0.5">{notif.message}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <Badge variant="outline" className={`text-xs capitalize ${typeColor(notif.type)}`}>
                          {notif.type.replace("_", " ")}
                        </Badge>
                        <span className="text-xs text-slate-400">
                          {new Date(notif.createdAt).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })}
                        </span>
                      </div>
                    </div>
                    {!notif.isRead && (
                      <Button variant="ghost" size="sm" className="text-xs shrink-0 h-7"
                        onClick={() => handleMarkRead(notif.id)}>
                        Mark read
                      </Button>
                    )}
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
