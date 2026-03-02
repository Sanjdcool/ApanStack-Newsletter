"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Bell, X, UserPlus, MessageCircle, Heart, Settings as SettingsIcon } from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";

interface ActivityItem {
  id: string;
  type: "subscriber" | "comment" | "like" | "system";
  message: string;
  timestamp: Date;
  read: boolean;
  link?: string;
}

// Mock data - replace with real data from API
const mockActivities: ActivityItem[] = [
  {
    id: "1",
    type: "subscriber",
    message: "1 user subscribed to The System Design Newsletter because of your share",
    timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 mins ago
    read: false,
  },
  {
    id: "2",
    type: "comment",
    message: "New comment on your post 'Getting Started with React'",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
    read: true,
    link: "/dashboard/posts",
  },
  {
    id: "3",
    type: "like",
    message: "5 people liked your post 'Web Development Tips'",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5), // 5 hours ago
    read: true,
    link: "/dashboard/posts",
  },
];

export default function ActivityPanel() {
  const [activities, setActivities] = useState<ActivityItem[]>(mockActivities);
  const [showPanel, setShowPanel] = useState(false);
  const unreadCount = activities.filter((a) => !a.read).length;

  const getIcon = (type: string) => {
    switch (type) {
      case "subscriber":
        return <UserPlus className="h-4 w-4" />;
      case "comment":
        return <MessageCircle className="h-4 w-4" />;
      case "like":
        return <Heart className="h-4 w-4" />;
      default:
        return <SettingsIcon className="h-4 w-4" />;
    }
  };

  const markAllAsRead = () => {
    setActivities(activities.map((a) => ({ ...a, read: true })));
  };

  return (
    <>
      {/* Bell Icon Button */}
      <button
        onClick={() => setShowPanel(!showPanel)}
        className="relative p-2 hover:bg-muted dark:hover:bg-muted/80 rounded-lg transition-colors"
      >
        <Bell className="h-5 w-5 text-muted-foreground" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 h-2 w-2 bg-orange-500 rounded-full" />
        )}
      </button>

      {/* Activity Panel */}
      {showPanel && (
        <div className="fixed right-4 top-16 w-96 max-h-[600px] z-50 animate-in slide-in-from-top-5">
          <Card className="shadow-2xl border">
            <div className="p-4 border-b flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-lg">Activity</h3>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 bg-orange-500 text-white text-xs rounded-full">
                    {unreadCount}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={markAllAsRead}
                  className="text-xs text-primary hover:underline"
                >
                  Mark all read
                </button>
                <button
                  onClick={() => setShowPanel(false)}
                  className="p-1 hover:bg-muted dark:hover:bg-muted/80 rounded"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="max-h-[500px] overflow-y-auto">
              {activities.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">
                  <Bell className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No new activity</p>
                </div>
              ) : (
                <div className="divide-y">
                  {activities.map((activity) => (
                    <div
                      key={activity.id}
                      className={`p-4 hover:bg-muted/50 dark:hover:bg-muted/30 transition-colors ${
                        !activity.read ? "bg-primary/10 dark:bg-primary/5" : ""
                      }`}
                    >
                      {activity.link ? (
                        <Link href={activity.link} className="flex gap-3">
                          <div className="flex-shrink-0 w-10 h-10 bg-primary/10 dark:bg-primary/5 rounded-lg flex items-center justify-center text-primary dark:text-primary/80">
                            {getIcon(activity.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-foreground">
                              {activity.message}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {format(activity.timestamp, "MMM d, h:mm a")}
                            </p>
                          </div>
                        </Link>
                      ) : (
                        <div className="flex gap-3">
                          <div className="flex-shrink-0 w-10 h-10 bg-primary/10 dark:bg-primary/5 rounded-lg flex items-center justify-center text-primary dark:text-primary/80">
                            {getIcon(activity.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-foreground">
                              {activity.message}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {format(activity.timestamp, "MMM d, h:mm a")}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-3 border-t text-center">
              <Link
                href="/dashboard/activity"
                className="text-sm text-primary hover:underline"
                onClick={() => setShowPanel(false)}
              >
                See all
              </Link>
            </div>
          </Card>
        </div>
      )}

      {/* Backdrop */}
      {showPanel && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowPanel(false)}
        />
      )}
    </>
  );
}

