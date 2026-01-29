import { useLocation, useNavigate } from "react-router-dom";
import { Home, Briefcase, GraduationCap, ShieldCheck, User, LogOut, ChevronDown, List, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const DesktopNav = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { auth, verify, logout } = useAuth();

  const navItems = [
    { id: "home", label: "Home", icon: Home, path: "/home" },
    { id: "learn", label: "Learn", icon: GraduationCap, path: "/learn" },
    { id: "verify", label: "Verify", icon: ShieldCheck, path: "/verify" },
  ];

  const isJobsActive = location.pathname.startsWith("/jobs");

  const handleLogout = () => {
    logout();
    navigate("/auth");
  };

  return (
    <header className="hidden md:block border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-8">
            <div className="cursor-pointer" onClick={() => navigate("/home")}>
              <h1 className="text-xl font-bold text-primary">TalentGrid Suite</h1>
              <p className="text-[10px] text-muted-foreground leading-tight">Professional Verification</p>
            </div>

            {/* Navigation */}
            <nav className="flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname.startsWith(item.path);
                
                return (
                  <button
                    key={item.id}
                    onClick={() => navigate(item.path)}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors",
                      "hover:bg-accent hover:text-accent-foreground",
                      isActive && "bg-primary/10 text-primary"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
              
              {/* Jobs Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors",
                      "hover:bg-accent hover:text-accent-foreground",
                      isJobsActive && "bg-primary/10 text-primary"
                    )}
                  >
                    <Briefcase className="h-4 w-4" />
                    <span>Jobs</span>
                    <ChevronDown className="h-3 w-3 ml-1" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-56">
                  <DropdownMenuItem 
                    onClick={() => navigate("/jobs")}
                    className={cn(
                      "cursor-pointer",
                      location.pathname === "/jobs" && "bg-accent"
                    )}
                  >
                    <List className="h-4 w-4 mr-2" />
                    <span>Browse Jobs</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => navigate("/jobs/swipe")}
                    className={cn(
                      "cursor-pointer",
                      location.pathname === "/jobs/swipe" && "bg-accent"
                    )}
                  >
                    <Sparkles className="h-4 w-4 mr-2" />
                    <span>Discover Jobs</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </nav>
          </div>

          {/* User Profile */}
          <div className="flex items-center gap-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-accent/50 transition-all border border-transparent hover:border-border">
                  <Avatar className="h-9 w-9 border-2 border-primary/20">
                    <AvatarFallback className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground text-sm font-semibold">
                      {auth.user?.fullName?.[0]?.toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex items-center gap-3">
                    <div className="text-left">
                      <p className="text-sm font-semibold leading-tight">{auth.user?.fullName || "User"}</p>
                      <div className="mt-1">
                        {verify.status === "verified" ? (
                          <Badge className="text-[10px] h-4 px-1.5 bg-green-500 hover:bg-green-600 border-0">
                            <ShieldCheck className="h-2.5 w-2.5 mr-0.5" />
                            Verified
                          </Badge>
                        ) : verify.status === "pending" ? (
                          <Badge variant="outline" className="text-[10px] h-4 px-1.5">Pending</Badge>
                        ) : (
                          <Badge variant="secondary" className="text-[10px] h-4 px-1.5">Unverified</Badge>
                        )}
                      </div>
                    </div>
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  </div>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 bg-background border shadow-lg z-50 p-2">
                <DropdownMenuItem 
                  onClick={() => navigate("/me")} 
                  className="cursor-pointer rounded-md px-3 py-2.5 focus:bg-accent"
                >
                  <User className="h-4 w-4 mr-3 text-muted-foreground" />
                  <span className="font-medium">Profile</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="my-1" />
                <DropdownMenuItem 
                  onClick={handleLogout} 
                  className="cursor-pointer rounded-md px-3 py-2.5 text-destructive focus:text-destructive focus:bg-destructive/10"
                >
                  <LogOut className="h-4 w-4 mr-3" />
                  <span className="font-medium">Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
};

export default DesktopNav;
