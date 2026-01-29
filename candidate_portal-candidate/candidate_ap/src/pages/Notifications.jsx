import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Bell, Briefcase, ShieldCheck, MessageCircle } from "lucide-react";

const Notifications = () => {
  const navigate = useNavigate();

  const notifications = [
    { id: 1, type: "application", title: "Application Update", message: "Your application for Senior Developer at Tech Corp is under review", time: "2 hours ago", read: false, icon: Briefcase },
    { id: 2, type: "verification", title: "Verification Complete", message: "Your profile has been successfully verified", time: "1 day ago", read: false, icon: ShieldCheck },
    { id: 3, type: "message", title: "New Message", message: "StartupXYZ wants to connect with you", time: "3 days ago", read: true, icon: MessageCircle },
    { id: 4, type: "application", title: "Interview Scheduled", message: "Interview scheduled for Product Designer position", time: "5 days ago", read: true, icon: Briefcase }
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 md:px-6 lg:px-8 py-4 md:py-5 space-y-4">
        {/* Header */}
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => navigate("/me")} className="h-8 w-8 p-0">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-base md:text-lg font-semibold flex items-center gap-1.5">
              <Bell className="h-4 w-4" />
              Notifications
            </h1>
            <p className="text-xs text-muted-foreground">
              {notifications.filter(n => !n.read).length} unread
            </p>
          </div>
        </div>

        {/* Notifications List */}
        <div className="space-y-2">
          {notifications.map((notification) => {
            const Icon = notification.icon;
            return (
              <Card 
                key={notification.id} 
                className={`hover:shadow-sm transition-shadow border ${!notification.read ? 'border-primary/30 bg-primary/5' : ''}`}
              >
                <CardContent className="p-3">
                  <div className="flex items-start gap-2.5">
                    <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${
                      !notification.read ? 'bg-primary/10' : 'bg-muted'
                    }`}>
                      <Icon className={`h-4 w-4 ${!notification.read ? 'text-primary' : 'text-muted-foreground'}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h3 className="text-xs font-medium">{notification.title}</h3>
                        {!notification.read && (
                          <Badge className="bg-primary text-white h-4 px-1.5 text-xs">New</Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mb-1.5">{notification.message}</p>
                      <p className="text-xs text-muted-foreground">{notification.time}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Notifications;
