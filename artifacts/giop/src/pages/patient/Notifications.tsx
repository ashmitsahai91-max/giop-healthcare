import React from "react";
import { useListNotifications, useMarkNotificationRead, useMarkAllNotificationsRead, getListNotificationsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { Bell, Calendar, Pill, Thermometer, AlertTriangle, Info, Check } from "lucide-react";

export function Notifications() {
  const queryClient = useQueryClient();
  const { data: notifications, isLoading } = useListNotifications();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const handleMarkRead = (id: number) => {
    markRead.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListNotificationsQueryKey() });
      }
    });
  };

  const handleMarkAllRead = () => {
    markAllRead.mutate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListNotificationsQueryKey() });
      }
    });
  };

  const getTypeInfo = (type: string) => {
    switch (type) {
      case "appointment": return { icon: <Calendar className="h-4 w-4" />, color: "bg-blue-100 text-blue-800" };
      case "prescription": return { icon: <Pill className="h-4 w-4" />, color: "bg-green-100 text-green-800" };
      case "lab_report": return { icon: <Thermometer className="h-4 w-4" />, color: "bg-orange-100 text-orange-800" };
      case "sos": return { icon: <AlertTriangle className="h-4 w-4" />, color: "bg-red-100 text-red-800" };
      default: return { icon: <Info className="h-4 w-4" />, color: "bg-slate-100 text-slate-800" };
    }
  };

  if (isLoading) return <Skeleton className="h-64 w-full" />;

  const sortedNotifications = [...(notifications || [])].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const unreadCount = sortedNotifications.filter(n => !n.isRead).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold tracking-tight">Notifications</h2>
          {unreadCount > 0 && (
            <Badge variant="default" className="rounded-full h-6 w-6 flex items-center justify-center p-0">
              {unreadCount}
            </Badge>
          )}
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={handleMarkAllRead} disabled={markAllRead.isPending}>
            <Check className="mr-2 h-4 w-4" />
            Mark all as read
          </Button>
        )}
      </div>

      {sortedNotifications.length === 0 ? (
        <div className="text-center py-12 text-slate-500 border rounded-lg border-dashed flex flex-col items-center justify-center">
          <Bell className="h-12 w-12 text-slate-300 mb-4" />
          <p>You have no notifications.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sortedNotifications.map((notif) => {
            const typeInfo = getTypeInfo(notif.type);
            return (
              <Card key={notif.id} className={!notif.isRead ? "bg-blue-50/50 border-blue-100" : ""}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    <div className={`p-2 rounded-full ${typeInfo.color}`}>
                      {typeInfo.icon}
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-start justify-between">
                        <p className={`text-sm font-medium ${!notif.isRead ? "text-slate-900" : "text-slate-700"}`}>
                          {notif.title}
                        </p>
                        <span className="text-xs text-slate-500 whitespace-nowrap ml-4">
                          {new Date(notif.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className={`text-sm ${!notif.isRead ? "text-slate-700" : "text-slate-500"}`}>
                        {notif.message}
                      </p>
                      {!notif.isRead && (
                        <div className="mt-2 pt-2">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-8 text-blue-600 hover:text-blue-800 hover:bg-blue-100 -ml-3"
                            onClick={() => handleMarkRead(notif.id)}
                            disabled={markRead.isPending}
                          >
                            Mark as read
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
