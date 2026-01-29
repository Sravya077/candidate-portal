import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ArrowLeft, Settings as SettingsIcon, Bell, Lock } from "lucide-react";

const Settings = () => {
  const navigate = useNavigate();
  
  const [settings, setSettings] = useState({
    emailNotifications: true,
    pushNotifications: false,
    profilePublic: true,
    showEmail: false,
    showPhone: false
  });

  const handleToggle = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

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
              <SettingsIcon className="h-4 w-4" />
              Settings
            </h1>
            <p className="text-xs text-muted-foreground">Manage your preferences</p>
          </div>
        </div>

        {/* Notifications */}
        <Card>
          <CardContent className="p-3 space-y-3">
            <div className="flex items-center gap-2 mb-2">
              <Bell className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold">Notifications</h2>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium">Email Notifications</p>
                <p className="text-xs text-muted-foreground">Receive updates via email</p>
              </div>
              <Switch
                checked={settings.emailNotifications}
                onCheckedChange={() => handleToggle('emailNotifications')}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium">Push Notifications</p>
                <p className="text-xs text-muted-foreground">Receive push alerts</p>
              </div>
              <Switch
                checked={settings.pushNotifications}
                onCheckedChange={() => handleToggle('pushNotifications')}
              />
            </div>
          </CardContent>
        </Card>

        {/* Privacy */}
        <Card>
          <CardContent className="p-3 space-y-3">
            <div className="flex items-center gap-2 mb-2">
              <Lock className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold">Privacy</h2>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium">Public Profile</p>
                <p className="text-xs text-muted-foreground">Make profile visible to all</p>
              </div>
              <Switch
                checked={settings.profilePublic}
                onCheckedChange={() => handleToggle('profilePublic')}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium">Show Email</p>
                <p className="text-xs text-muted-foreground">Display email on profile</p>
              </div>
              <Switch
                checked={settings.showEmail}
                onCheckedChange={() => handleToggle('showEmail')}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium">Show Phone</p>
                <p className="text-xs text-muted-foreground">Display phone on profile</p>
              </div>
              <Switch
                checked={settings.showPhone}
                onCheckedChange={() => handleToggle('showPhone')}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Settings;
