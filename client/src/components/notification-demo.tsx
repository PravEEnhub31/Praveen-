import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Bell, AlertTriangle, TrendingUp, Package, Trophy } from "lucide-react";

export default function NotificationDemo() {
  const { toast } = useToast();
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: "warning",
      title: "Low Stock Alert",
      message: "Tea leaves running low (5 units left)",
      icon: <Package className="h-4 w-4" />,
      time: "2 minutes ago",
      read: false
    },
    {
      id: 2,
      type: "success", 
      title: "Daily Target Achieved",
      message: "You've reached today's sales target of ₹2,000!",
      icon: <TrendingUp className="h-4 w-4" />,
      time: "1 hour ago",
      read: false
    },
    {
      id: 3,
      type: "info",
      title: "Achievement Unlocked",
      message: "Bill Scanner - Used Bill Snap 5 times",
      icon: <Trophy className="h-4 w-4" />,
      time: "3 hours ago", 
      read: true
    }
  ]);

  const markAsRead = (id: number) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === id ? { ...notif, read: true } : notif
      )
    );
  };

  const showSampleNotification = () => {
    toast({
      title: "🔔 Test Notification",
      description: "Notifications are working perfectly!",
    });
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Bell className="h-5 w-5" />
            <span>Notifications</span>
          </div>
          {unreadCount > 0 && (
            <Badge className="bg-red-500 text-white">
              {unreadCount}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 mb-4">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`p-3 rounded-lg border ${
                notification.read 
                  ? "bg-gray-50 text-gray-600" 
                  : "bg-white border-blue-200"
              }`}
              onClick={() => markAsRead(notification.id)}
            >
              <div className="flex items-start space-x-3">
                <div className={`p-1 rounded-full ${
                  notification.type === 'warning' ? 'bg-yellow-100 text-yellow-600' :
                  notification.type === 'success' ? 'bg-green-100 text-green-600' :
                  'bg-blue-100 text-blue-600'
                }`}>
                  {notification.icon}
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-sm">{notification.title}</h4>
                  <p className="text-xs text-gray-600 mt-1">{notification.message}</p>
                  <span className="text-xs text-gray-400">{notification.time}</span>
                </div>
                {!notification.read && (
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                )}
              </div>
            </div>
          ))}
        </div>
        
        <Button 
          onClick={showSampleNotification}
          className="w-full"
          variant="outline"
        >
          Test Notification System
        </Button>
      </CardContent>
    </Card>
  );
}