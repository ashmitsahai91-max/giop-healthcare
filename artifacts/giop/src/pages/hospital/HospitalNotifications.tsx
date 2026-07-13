import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell, BellOff, CheckCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListHospitalNotifications,
  useMarkAllHospitalNotificationsRead,
  useMarkHospitalNotificationRead,
  getListHospitalNotificationsQueryKey,
} from "@workspace/api-client-react";
import type { Notification } from "@workspace/api-client-react";

const typeIcons: Record<string, string> = {
  appointment: "📅",
  prescription: "💊",
  lab: "🧪",
  sos: "🚨",
  general: "📢",
};

export function HospitalNotifications() {
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data: notifications, isLoading } = useListHospitalNotifications({
    query: { queryKey: getListHospitalNotificationsQueryKey() },
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: getListHospitalNotificationsQueryKey() });

  const markAll = useMarkAllHospitalNotificationsRead({
    mutation: {
      onSuccess: () => { toast({ title: "All notifications marked as read" }); invalidate(); },
      onError: () => toast({ title: "Failed", variant: "destructive" }),
    },
  });

  const markOne = useMarkHospitalNotificationRead({
    mutation: {
      onSuccess: () => invalidate(),
    },
  });

  const unreadCount = notifications?.filter((n) => !n.isRead).length ?? 0;

  if (isLoading) return <div className="flex items-center justify-center h-64 text-slate-500">Loading…</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Notifications</h2>
          <p className="text-slate-500 text-sm mt-1">
            {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" onClick={() => markAll.mutate(undefined)} disabled={markAll.isPending}>
            <CheckCheck className="h-4 w-4 mr-2" /> Mark all read
          </Button>
        )}
      </div>

      {!notifications || notifications.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-slate-400">
            <BellOff className="h-10 w-10 mb-3 opacity-50" />
            <p className="font-medium">No notifications yet</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {notifications.map((notif: Notification) => (
            <Card
              key={notif.id}
              className={`cursor-pointer transition-colors hover:bg-slate-50 ${!notif.isRead ? "border-teal-200 bg-teal-50/30" : ""}`}
              onClick={() => { if (!notif.isRead) markOne.mutate({ id: notif.id }); }}
            >
              <CardContent className="pt-4 pb-4">
                <div className="flex items-start gap-3">
                  <span className="text-xl mt-0.5">{typeIcons[notif.type] ?? "📢"}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className={`text-sm font-semibold ${!notif.isRead ? "text-slate-900" : "text-slate-700"}`}>
                        {notif.title}
                      </h4>
                      {!notif.isRead && (
                        <span className="h-2 w-2 rounded-full bg-teal-500 shrink-0" />
                      )}
                    </div>
                    <p className="text-sm text-slate-600 mt-0.5">{notif.message}</p>
                    <p className="text-xs text-slate-400 mt-1">
                      {new Date(notif.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                    </p>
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
