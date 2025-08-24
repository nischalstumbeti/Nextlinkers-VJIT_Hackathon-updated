import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { notifications } from "@/lib/data"
import { cn } from "@/lib/utils"

export default function NotificationsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">Notification Center</h1>
        <p className="text-muted-foreground">All your updates and alerts in one place.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Recent Notifications</CardTitle>
          <CardDescription>You have {notifications.filter(n => !n.read).length} unread notifications.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={cn(
                  "flex items-start gap-4 p-4 rounded-lg border",
                  notification.read ? "bg-card" : "bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800"
                )}
              >
                <notification.icon className={cn("h-5 w-5 mt-1 flex-shrink-0", notification.read ? "text-muted-foreground" : "text-primary")} />
                <div className="flex-1">
                  <p className={cn("font-medium", notification.read ? "" : "text-primary-foreground")}>{notification.message}</p>
                  <p className="text-sm text-muted-foreground">{notification.time}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
