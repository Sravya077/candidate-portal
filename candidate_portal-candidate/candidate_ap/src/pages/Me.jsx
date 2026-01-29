import { useAuth } from "@/contexts/AuthContext";
import { useCredits } from "@/contexts/CreditsContext";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Settings, LogOut, User, ShoppingBag, Briefcase, Bell, Edit, ChevronRight, ShieldCheck, Mail, Phone, ShieldAlert, Clock, CheckCircle2, XCircle, AlertCircle, CreditCard, TrendingUp } from "lucide-react";
import { useState } from "react";
import PurchaseCreditsModal from "@/components/PurchaseCreditsModal";

const Me = () => {
  const { auth, verify, logout } = useAuth();
  const { credits } = useCredits();
  const navigate = useNavigate();
  const [isPurchaseOpen, setIsPurchaseOpen] = useState(false);
  const [lastResumeScore] = useState(87);

  const handleLogout = () => {
    logout();
    navigate("/auth");
  };

  const stats = [
    { label: "Applications", value: 12, color: "text-blue-600" },
    { label: "Saved Jobs", value: 8, color: "text-green-600" },
    { label: "Courses", value: 5, color: "text-purple-600" },
    { label: "Profile Views", value: 234, color: "text-orange-600" }
  ];

  const recentApplications = [
    {
      id: 1,
      company: "Tech Corp",
      position: "Senior Frontend Developer",
      appliedDate: "2 days ago",
      status: "under_review",
      logo: "TC",
      resumeScore: 87
    },
    {
      id: 2,
      company: "StartupXYZ",
      position: "Product Designer",
      appliedDate: "5 days ago",
      status: "interview",
      logo: "SX",
      resumeScore: 92
    },
    {
      id: 3,
      company: "Design Studio",
      position: "UX Researcher",
      appliedDate: "1 week ago",
      status: "rejected",
      logo: "DS",
      resumeScore: 78
    }
  ];

  const getScoreColor = (score) => {
    if (score >= 85) return { text: "text-green-600", bg: "bg-green-500/10", border: "border-green-500/20" };
    if (score >= 70) return { text: "text-yellow-600", bg: "bg-yellow-500/10", border: "border-yellow-500/20" };
    return { text: "text-red-600", bg: "bg-red-500/10", border: "border-red-500/20" };
  };

  const getStatusConfig = (status) => {
    switch(status) {
      case "under_review":
        return {
          label: "Under Review",
          icon: Clock,
          color: "text-yellow-600",
          bgColor: "bg-yellow-500/10",
          borderColor: "border-yellow-500/20"
        };
      case "interview":
        return {
          label: "Interview",
          icon: CheckCircle2,
          color: "text-green-600",
          bgColor: "bg-green-500/10",
          borderColor: "border-green-500/20"
        };
      case "rejected":
        return {
          label: "Rejected",
          icon: XCircle,
          color: "text-red-600",
          bgColor: "bg-red-500/10",
          borderColor: "border-red-500/20"
        };
      default:
        return {
          label: "Pending",
          icon: AlertCircle,
          color: "text-gray-600",
          bgColor: "bg-gray-500/10",
          borderColor: "border-gray-500/20"
        };
    }
  };

  const menuItems = [
    { 
      icon: User, 
      title: "Profile Settings", 
      description: "Edit your personal information", 
      path: "/me/profile",
      color: "text-blue-600",
      bgColor: "bg-blue-500/10"
    },
    { 
      icon: Briefcase, 
      title: "My Applications", 
      description: "Track your job applications", 
      path: "/me/applications",
      color: "text-green-600",
      bgColor: "bg-green-500/10",
      badge: "12"
    },
    { 
      icon: ShieldAlert, 
      title: "Fake Offer Detection", 
      description: "Verify job offer authenticity", 
      path: "/fake-offer-detection",
      color: "text-red-600",
      bgColor: "bg-red-500/10"
    },
    { 
      icon: ShoppingBag, 
      title: "Orders & Purchases", 
      description: "View your order history", 
      path: "/me/orders",
      color: "text-purple-600",
      bgColor: "bg-purple-500/10"
    },
    { 
      icon: Bell, 
      title: "Notifications", 
      description: "Manage your preferences", 
      path: "/me/notifications",
      color: "text-orange-600",
      bgColor: "bg-orange-500/10",
      badge: "3"
    },
    { 
      icon: Settings, 
      title: "Settings & Privacy", 
      description: "Account settings and security", 
      path: "/me/settings",
      color: "text-gray-600",
      bgColor: "bg-gray-500/10"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="w-full md:px-6 lg:px-8 xl:px-12 px-4 py-4 md:py-5 space-y-4 md:space-y-5">
        {/* Profile Card - Compact */}
        <Card className="border overflow-hidden hover:shadow-md transition-shadow">
          <div className="h-20 md:h-24 bg-gradient-to-r from-primary via-primary/80 to-primary/60" />
          <CardContent className="relative pt-0 pb-4 px-4 md:px-6">
            <div className="flex items-start gap-4 -mt-10 md:-mt-12">
              <Avatar className="h-20 w-20 md:h-24 md:w-24 border-4 border-background shadow-lg ring-2 ring-primary/10">
                <AvatarFallback className="text-2xl md:text-3xl bg-gradient-to-br from-primary to-primary/60 text-white font-bold">
                  {auth.user?.fullName?.[0]?.toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 min-w-0 pt-3 md:pt-4">
                <div className="flex items-center gap-2 mb-1">
                  <h1 className="text-xl md:text-2xl font-bold line-clamp-1">{auth.user?.fullName || "User"}</h1>
                  {verify.status === "verified" && (
                    <Badge className="bg-green-600 hover:bg-green-700 text-white text-xs h-5 px-2">
                      <ShieldCheck className="h-3 w-3 mr-1" />
                      Verified
                    </Badge>
                  )}
                </div>
                
                <div className="flex flex-wrap gap-3 text-sm text-muted-foreground mt-2">
                  {auth.user?.email && (
                    <span className="flex items-center gap-1.5">
                      <Mail className="h-4 w-4" />
                      {auth.user.email}
                    </span>
                  )}
                  {auth.user?.mobile && (
                    <>
                      <span className="hidden md:inline">•</span>
                      <span className="flex items-center gap-1.5">
                        <Phone className="h-4 w-4" />
                        {auth.user.mobile}
                      </span>
                    </>
                  )}
                </div>
              </div>

              <Button variant="outline" size="sm" className="h-7 text-xs px-2 shrink-0">
                <Edit className="h-3 w-3 mr-1" />
                Edit
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Stats Grid - Compact */}
        <div className="grid grid-cols-4 gap-2 md:gap-3">
          {stats.map((stat) => (
            <Card key={stat.label} className="border hover:shadow-sm transition-shadow">
              <CardContent className="p-2.5 md:p-3 text-center">
                <p className={`text-xl md:text-2xl font-bold ${stat.color} mb-0.5`}>{stat.value}</p>
                <p className="text-[10px] md:text-xs text-muted-foreground line-clamp-1">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Application Status - Compact */}
        <Card className="border">
          <CardContent className="p-3 md:p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm md:text-base font-semibold flex items-center gap-1.5">
                <Briefcase className="h-4 w-4 text-primary" />
                Recent Applications
              </h2>
              <Button variant="ghost" size="sm" className="h-7 text-xs text-primary px-2" onClick={() => navigate("/me/applications")}>
                View All
              </Button>
            </div>
            
            <div className="space-y-2.5">
              {recentApplications.map((app) => {
                const statusConfig = getStatusConfig(app.status);
                const StatusIcon = statusConfig.icon;
                const scoreColor = getScoreColor(app.resumeScore);
                
                return (
                  <div 
                    key={app.id}
                    className={`border ${statusConfig.borderColor} rounded-lg p-3 hover:shadow-sm transition-all cursor-pointer`}
                  >
                    <div className="flex items-start gap-2.5 mb-2.5">
                      <div className="h-10 w-10 shrink-0 rounded-lg border bg-primary/5 flex items-center justify-center">
                        <span className="text-xs font-bold text-primary">{app.logo}</span>
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-sm line-clamp-1 mb-1">{app.position}</h3>
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs text-muted-foreground line-clamp-1">{app.company}</p>
                          <Badge variant="outline" className={`text-[10px] h-5 px-1.5 shrink-0 ${statusConfig.bgColor} ${statusConfig.color} ${statusConfig.borderColor}`}>
                            <StatusIcon className="h-2.5 w-2.5 mr-0.5" />
                            {statusConfig.label}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    
                    {/* Resume Score */}
                    <div className={`flex items-center justify-between p-2 rounded-md ${scoreColor.bg} ${scoreColor.border} border`}>
                      <span className="text-xs font-medium">Resume Match</span>
                      <div className="flex items-center gap-1.5">
                        <div className="h-1.5 w-20 bg-muted rounded-full overflow-hidden">
                          <div 
                            className={`h-full ${scoreColor.text.replace('text-', 'bg-')}`}
                            style={{ width: `${app.resumeScore}%` }}
                          />
                        </div>
                        <span className={`text-xs font-bold ${scoreColor.text}`}>{app.resumeScore}%</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Progress - Compact */}
            <div className="mt-3 p-3 bg-muted/30 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium">Success Rate</span>
                <span className="text-sm font-bold text-primary">67%</span>
              </div>
              <Progress value={67} className="h-2" />
              <p className="text-xs text-muted-foreground mt-1.5">8 of 12 progressed</p>
            </div>
          </CardContent>
        </Card>

        {/* Credits & Resume Score Cards */}
        <div className="grid md:grid-cols-2 gap-3 md:gap-4">
          {/* Credits Card */}
          <Card 
            className="border border-primary/20 bg-gradient-to-br from-primary/5 via-background to-background hover:shadow-md transition-all cursor-pointer"
            onClick={() => setIsPurchaseOpen(true)}
          >
            <CardContent className="p-3 md:p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="text-sm font-semibold flex items-center gap-1.5 mb-1">
                    <CreditCard className="h-4 w-4 text-primary" />
                    Your Credits
                  </h2>
                  <p className="text-xs text-muted-foreground">For AI-powered features</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl md:text-3xl font-bold text-primary">{credits}</p>
                  <p className="text-[10px] md:text-xs text-muted-foreground">available</p>
                </div>
              </div>

              <Button className="w-full h-9 text-xs">
                Buy More Credits
              </Button>
            </CardContent>
          </Card>

          {/* Resume Score - Link to dedicated page */}
          <Card 
            className="border border-green-500/20 bg-gradient-to-br from-green-500/5 via-background to-background hover:shadow-md transition-all cursor-pointer group"
            onClick={() => navigate("/me/resume-score")}
          >
            <CardContent className="p-3 md:p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="text-sm font-semibold flex items-center gap-1.5 mb-1 group-hover:text-primary transition-colors">
                    <TrendingUp className="h-4 w-4 text-green-600" />
                    Resume Score
                  </h2>
                  <p className="text-xs text-muted-foreground">AI-powered analysis</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl md:text-3xl font-bold text-green-600">{lastResumeScore}%</p>
                  <p className="text-[10px] md:text-xs text-muted-foreground">last score</p>
                </div>
              </div>

              <div className="p-2.5 bg-muted/30 rounded-lg mb-3">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-medium">Resume Match</span>
                  <span className="text-xs font-bold text-green-600">{lastResumeScore}%</span>
                </div>
                <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-green-600 transition-all"
                    style={{ width: `${lastResumeScore}%` }}
                  />
                </div>
              </div>

              <Button className="w-full h-9 text-xs bg-green-600 hover:bg-green-700">
                <TrendingUp className="h-3 w-3 mr-1.5" />
                Calculate New Score
                <ChevronRight className="h-3 w-3 ml-auto" />
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Menu Items - Compact Grid */}
        <div className="grid md:grid-cols-2 gap-2.5 md:gap-3">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Card 
                key={item.title}
                className="group hover:shadow-md hover:border-primary/20 transition-all cursor-pointer border"
                onClick={() => navigate(item.path)}
              >
                <CardContent className="p-3 md:p-3.5">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${item.bgColor} shrink-0 group-hover:scale-105 transition-transform`}>
                      <Icon className={`h-4 w-4 ${item.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <h3 className="font-semibold text-sm group-hover:text-primary transition-colors line-clamp-1">
                          {item.title}
                        </h3>
                        {item.badge && (
                          <Badge variant="secondary" className="text-[10px] h-4 px-1.5">
                            {item.badge}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-1">{item.description}</p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Logout - Compact */}
        <Card className="border border-destructive/20">
          <CardContent className="p-3 md:p-3.5">
            <Button 
              variant="ghost" 
              className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10 h-auto py-2.5 text-sm"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4 mr-2.5" />
              <div className="text-left">
                <div className="font-semibold text-sm">Logout</div>
                <div className="text-xs opacity-70">Sign out of your account</div>
              </div>
            </Button>
          </CardContent>
        </Card>
      </div>

      <PurchaseCreditsModal open={isPurchaseOpen} onOpenChange={setIsPurchaseOpen} />
    </div>
  );
};

export default Me;
