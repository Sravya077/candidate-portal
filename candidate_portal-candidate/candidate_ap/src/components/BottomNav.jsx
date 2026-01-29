import { useLocation, useNavigate } from "react-router-dom";
import { Home, Briefcase, GraduationCap, ShieldCheck, User, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const BottomNav = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const tabs = [
    { id: "home", label: "Home", icon: Home, path: "/home" },
    { id: "learn", label: "Learn", icon: GraduationCap, path: "/learn" },
    { id: "verify", label: "Verify", icon: ShieldCheck, path: "/verify" },
    { id: "me", label: "Me", icon: User, path: "/me" }
  ];

  const isJobsActive = location.pathname.startsWith("/jobs");

  return (
    <nav 
      className="fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50 md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex items-center justify-around h-16">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = location.pathname === tab.path;
          
          return (
            <button
              key={tab.id}
              onClick={() => navigate(tab.path)}
              className={cn(
                "flex flex-col items-center justify-center flex-1 h-full min-w-[44px] gap-1 transition-colors",
                isActive 
                  ? "text-primary" 
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="h-5 w-5" />
              <span className="text-xs font-medium">{tab.label}</span>
            </button>
          );
        })}
        
        {/* Jobs Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "flex flex-col items-center justify-center flex-1 h-full min-w-[44px] gap-1 transition-colors",
                isJobsActive 
                  ? "text-primary" 
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Briefcase className="h-5 w-5" />
              <span className="text-xs font-medium">Jobs</span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="center" className="mb-2 w-48">
            <DropdownMenuItem 
              onClick={() => navigate("/jobs")}
              className={cn(
                "cursor-pointer",
                location.pathname === "/jobs" && "bg-accent"
              )}
            >
              <Briefcase className="h-4 w-4 mr-2" />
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
      </div>
    </nav>
  );
};

export default BottomNav;
