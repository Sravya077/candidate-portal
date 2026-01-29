import { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  MapPin, 
  Briefcase, 
  Building2, 
  Clock, 
  Users, 
  Star, 
  X, 
  Heart, 
  Bookmark,
  BookmarkCheck,
  TrendingUp,
  Sparkles,
  CheckCircle2,
  ArrowLeft,
  ArrowRight
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const JobsSwipe = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [appliedJobs, setAppliedJobs] = useState(new Set());
  const [passedJobs, setPassedJobs] = useState(new Set());
  const [savedJobs, setSavedJobs] = useState(new Set());
  const cardRef = useRef(null);
  const { toast } = useToast();

  const jobs = [
    {
      id: 1,
      jobId: "JOB-001",
      title: "Senior Frontend Developer",
      company: "Tech Corp",
      logo: "TC",
      location: "Bangalore",
      experience: "3-5 years",
      ctcRange: "15 - 25 LPA",
      type: "Full-time",
      workMode: "Remote",
      tags: ["React", "TypeScript", "Node.js"],
      posted: "2 hours ago",
      applicants: 45,
      featured: true,
      internal: false,
      rating: 4.5,
      description: "We are looking for an experienced Frontend Developer to join our team. You will be responsible for building user interfaces and implementing new features using React and TypeScript.",
      skills: ["React", "TypeScript", "Node.js", "CSS"],
      benefits: ["Health Insurance", "WFH", "Stock Options"]
    },
    {
      id: 2,
      jobId: "JOB-002",
      title: "Product Designer",
      company: "Design Studio",
      logo: "DS",
      location: "Mumbai",
      experience: "2-4 years",
      ctcRange: "12 - 18 LPA",
      type: "Full-time",
      workMode: "Hybrid",
      tags: ["Figma", "UI/UX", "Design System"],
      posted: "5 hours ago",
      applicants: 32,
      featured: false,
      internal: true,
      rating: 4.3,
      description: "Join our design team to create amazing products. You'll work on user experience design, create design systems, and collaborate with product and engineering teams.",
      skills: ["Figma", "UI/UX", "Design System", "Prototyping"],
      benefits: ["Health Insurance", "Flexible Hours"]
    },
    {
      id: 3,
      jobId: "JOB-003",
      title: "Marketing Manager",
      company: "StartupXYZ",
      logo: "SX",
      location: "Delhi",
      experience: "4-6 years",
      ctcRange: "18 - 28 LPA",
      type: "Full-time",
      workMode: "Onsite",
      tags: ["Digital Marketing", "SEO", "Analytics"],
      posted: "1 day ago",
      applicants: 87,
      featured: true,
      internal: false,
      rating: 4.7,
      description: "Lead marketing initiatives and campaigns. You'll be responsible for developing marketing strategies, managing campaigns, and analyzing performance metrics.",
      skills: ["Digital Marketing", "SEO", "Analytics", "Content Strategy"],
      benefits: ["Health Insurance", "Performance Bonus"]
    },
    {
      id: 4,
      jobId: "JOB-004",
      title: "Full Stack Engineer",
      company: "CloudTech Inc",
      logo: "CT",
      location: "Pune",
      experience: "4-6 years",
      ctcRange: "20 - 30 LPA",
      type: "Full-time",
      workMode: "Remote",
      tags: ["Node.js", "AWS", "MongoDB"],
      posted: "3 hours ago",
      applicants: 23,
      featured: false,
      internal: true,
      rating: 4.6,
      description: "Develop and maintain full stack applications. You'll work on both frontend and backend, deploy to cloud infrastructure, and ensure high-quality code.",
      skills: ["Node.js", "AWS", "MongoDB", "React", "Express"],
      benefits: ["Health Insurance", "WFH", "Learning Budget"]
    },
    {
      id: 5,
      jobId: "JOB-005",
      title: "Data Scientist",
      company: "AI Labs",
      logo: "AL",
      location: "Hyderabad",
      experience: "3-5 years",
      ctcRange: "22 - 32 LPA",
      type: "Full-time",
      workMode: "Hybrid",
      tags: ["Python", "ML", "TensorFlow"],
      posted: "6 hours ago",
      applicants: 56,
      featured: true,
      internal: false,
      rating: 4.8,
      description: "Build and deploy machine learning models. You'll work on data analysis, model development, and collaborate with engineering teams to deploy ML solutions.",
      skills: ["Python", "ML", "TensorFlow", "Data Analysis", "Statistics"],
      benefits: ["Health Insurance", "Research Budget", "Conference Attendance"]
    },
    {
      id: 6,
      jobId: "JOB-006",
      title: "DevOps Engineer",
      company: "Tech Solutions",
      logo: "TS",
      location: "Chennai",
      experience: "2-4 years",
      ctcRange: "14 - 22 LPA",
      type: "Full-time",
      workMode: "Remote",
      tags: ["Docker", "Kubernetes", "CI/CD"],
      posted: "4 hours ago",
      applicants: 34,
      featured: false,
      internal: true,
      rating: 4.4,
      description: "Manage infrastructure and deployment pipelines. You'll work on containerization, orchestration, and automate CI/CD processes.",
      skills: ["Docker", "Kubernetes", "CI/CD", "AWS", "Linux"],
      benefits: ["Health Insurance", "WFH", "Certification Support"]
    }
  ];

  const availableJobs = jobs.filter(job => 
    !appliedJobs.has(job.id) && !passedJobs.has(job.id)
  );

  const currentJob = availableJobs[currentIndex];

  const handleSwipe = useCallback((direction) => {
    if (!currentJob) return;

    if (direction === 'right') {
      setAppliedJobs(prev => new Set([...prev, currentJob.id]));
      toast({
        title: "Application Submitted",
        description: `Successfully applied for ${currentJob.title} at ${currentJob.company}`,
      });
    } else {
      setPassedJobs(prev => new Set([...prev, currentJob.id]));
    }

    setCurrentIndex(prev => {
      if (prev < availableJobs.length - 1) {
        return prev + 1;
      } else {
        return 0;
      }
    });

    setDragOffset({ x: 0, y: 0 });
  }, [currentJob, availableJobs.length, toast]);

  const handleMouseDown = (e) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    const deltaX = e.clientX - dragStart.x;
    const deltaY = e.clientY - dragStart.y;
    setDragOffset({ x: deltaX, y: deltaY });
  };

  const handleMouseUp = () => {
    if (!isDragging) return;
    const threshold = 100;
    if (Math.abs(dragOffset.x) > threshold) {
      handleSwipe(dragOffset.x > 0 ? 'right' : 'left');
    } else {
      setDragOffset({ x: 0, y: 0 });
    }
    setIsDragging(false);
  };

  const handleTouchStart = (e) => {
    const touch = e.touches[0];
    setIsDragging(true);
    setDragStart({ x: touch.clientX, y: touch.clientY });
  };

  const handleTouchMove = (e) => {
    if (!isDragging) return;
    const touch = e.touches[0];
    const deltaX = touch.clientX - dragStart.x;
    const deltaY = touch.clientY - dragStart.y;
    setDragOffset({ x: deltaX, y: deltaY });
  };

  const handleTouchEnd = () => {
    if (!isDragging) return;
    const threshold = 100;
    if (Math.abs(dragOffset.x) > threshold) {
      handleSwipe(dragOffset.x > 0 ? 'right' : 'left');
    } else {
      setDragOffset({ x: 0, y: 0 });
    }
    setIsDragging(false);
  };

  const toggleSaveJob = (jobId) => {
    setSavedJobs(prev => {
      const newSet = new Set(prev);
      if (newSet.has(jobId)) {
        newSet.delete(jobId);
        toast({
          title: "Removed from saved",
          description: "Job removed from your saved list",
        });
      } else {
        newSet.add(jobId);
        toast({
          title: "Job saved",
          description: "Job added to your saved list",
        });
      }
      return newSet;
    });
  };

  const rotation = dragOffset.x * 0.1;
  const opacity = 1 - Math.abs(dragOffset.x) / 400;

  if (!currentJob) {
    return (
      <div className="h-[calc(100vh-4rem)] flex items-center justify-center p-4 bg-background">
        <Card className="max-w-2xl w-full border-2 shadow-2xl">
          <CardContent className="p-8 md:p-12 text-center">
            <div className="mb-6 flex justify-center">
              <div className="h-20 w-20 md:h-24 md:w-24 rounded-full bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
                <CheckCircle2 className="h-10 w-10 md:h-12 md:w-12 text-primary" />
              </div>
            </div>
            <h2 className="text-2xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              All Opportunities Reviewed
            </h2>
            <p className="text-muted-foreground mb-8 text-base md:text-lg leading-relaxed max-w-md mx-auto">
              You've reviewed all available job opportunities. New positions are added regularly. 
              Check back soon for more opportunities that match your profile.
            </p>
            <Button 
              onClick={() => {
                setCurrentIndex(0);
                setAppliedJobs(new Set());
                setPassedJobs(new Set());
              }}
              size="lg"
              className="px-8 md:px-10 h-11 md:h-12 text-sm md:text-base"
            >
              Start Over
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col bg-background relative">
      {/* Compact Header with Swipe Instructions on Mobile */}
      <div className="flex-shrink-0 px-3 md:px-4 lg:px-6 pt-2 md:pt-3 pb-1.5 md:pb-2 border-b bg-background">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 md:gap-2.5 flex-1 min-w-0">
            <div className="h-7 w-7 md:h-9 md:w-9 rounded-lg bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shrink-0">
              <Sparkles className="h-3 w-3 md:h-4 md:w-4 text-primary-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-base md:text-xl lg:text-2xl font-bold tracking-tight truncate">Job Discovery</h1>
              {/* Swipe Instructions - Mobile Only */}
              <div className="md:hidden flex items-center gap-1.5 text-[10px] text-muted-foreground">
                <ArrowLeft className="h-3 w-3 text-red-500 shrink-0" />
                <span className="truncate">Swipe left to reject</span>
                <span className="mx-0.5">•</span>
                <ArrowRight className="h-3 w-3 text-green-500 shrink-0" />
                <span className="truncate">Swipe right to apply</span>
              </div>
              <p className="text-[10px] md:text-xs text-muted-foreground hidden md:block">
                Explore opportunities tailored to your profile
              </p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-2 text-xs md:text-sm shrink-0">
            <TrendingUp className="h-3.5 w-3.5 md:h-4 md:w-4 text-muted-foreground" />
            <span className="font-medium">{appliedJobs.size} Applied</span>
          </div>
        </div>
      </div>

      {/* Main Content - Scrollable on Mobile */}
      <div className="flex-1 flex items-center justify-center p-2 md:p-3 lg:p-6 bg-gradient-to-br from-muted/10 via-background to-background min-h-0 overflow-y-auto">
        <div className="w-full max-w-7xl mx-auto grid lg:grid-cols-12 gap-3 lg:gap-4 h-full py-2 md:py-0">
          {/* Left Sidebar - Desktop Only */}
          <div className="hidden lg:flex lg:col-span-3 flex-col gap-3 justify-center">
            <Card className="border shadow-sm">
              <CardContent className="p-4">
                <h3 className="text-sm font-semibold mb-3">Quick Stats</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Applied</span>
                    <span className="text-sm font-bold text-primary">{appliedJobs.size}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Passed</span>
                    <span className="text-sm font-bold">{passedJobs.size}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Remaining</span>
                    <span className="text-sm font-bold">{availableJobs.length - currentIndex - 1}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {availableJobs[currentIndex + 1] && (
              <Card className="border shadow-sm">
                <CardContent className="p-4">
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Next Opportunity</h3>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-12 w-12 border-2 shrink-0">
                      <AvatarFallback className="bg-muted text-muted-foreground text-sm font-bold">
                        {availableJobs[currentIndex + 1].logo}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-sm line-clamp-1">{availableJobs[currentIndex + 1].title}</h4>
                      <p className="text-xs text-muted-foreground line-clamp-1">{availableJobs[currentIndex + 1].company}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Center Card */}
          <div className="col-span-12 lg:col-span-6 flex items-center justify-center relative">
            <div
              ref={cardRef}
              className="relative w-full max-w-sm md:max-w-md mx-auto cursor-grab active:cursor-grabbing select-none"
              style={{
                transform: `translateX(${dragOffset.x}px) translateY(${dragOffset.y}px) rotate(${rotation}deg)`,
                opacity: Math.max(0.6, opacity),
                transition: isDragging ? 'none' : 'transform 0.4s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.4s ease-out',
                zIndex: 10,
              }}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              <Card className="border-2 shadow-2xl bg-white rounded-xl w-full">
                {/* Swipe Overlay - Lower z-index than toast (toast is z-[100]) */}
                {Math.abs(dragOffset.x) > 50 && (
                  <div className={`absolute inset-0 flex items-center justify-center z-[1] backdrop-blur-md rounded-xl ${
                    dragOffset.x > 0 
                      ? 'bg-gradient-to-br from-green-500/50 to-emerald-600/50' 
                      : 'bg-gradient-to-br from-red-500/50 to-rose-600/50'
                  }`}>
                    <div className={`text-3xl md:text-4xl lg:text-6xl font-black tracking-wider ${
                      dragOffset.x > 0 ? 'text-green-700' : 'text-red-700'
                    } drop-shadow-2xl`}>
                      {dragOffset.x > 0 ? 'APPLY' : 'PASS'}
                    </div>
                  </div>
                )}

                {/* Banner */}
                <div className="h-28 md:h-36 lg:h-44 bg-gradient-to-br from-primary via-primary/95 to-primary/80 relative rounded-t-xl">
                  {currentJob.featured && (
                    <div className="absolute top-2 md:top-3 right-2 md:right-4">
                      <Badge className="bg-white/25 backdrop-blur-sm text-white border-white/40 text-[10px] md:text-xs px-2 md:px-3 py-1 md:py-1.5 shadow-xl">
                        <Sparkles className="h-2.5 w-2.5 md:h-3 md:w-3 mr-1 md:mr-1.5" />
                        Featured
                      </Badge>
                    </div>
                  )}
                </div>

                <CardContent className="p-0">
                  <div className="px-4 md:px-5 lg:px-6 pb-4 md:pb-5 lg:pb-6 -mt-14 md:-mt-18 lg:-mt-22">
                    {/* Logo */}
                    <div className="flex justify-center mb-2 md:mb-3">
                      <Avatar className="h-20 w-20 md:h-24 md:w-24 lg:h-32 lg:w-32 border-4 border-white shadow-2xl">
                        <AvatarFallback className="bg-white text-primary text-xl md:text-2xl lg:text-4xl font-bold">
                          {currentJob.logo}
                        </AvatarFallback>
                      </Avatar>
                    </div>

                    {/* Title & Company */}
                    <div className="text-center mb-2 md:mb-3">
                      <h2 className="text-lg md:text-xl lg:text-2xl font-bold text-foreground mb-1.5 md:mb-2 line-clamp-2 leading-tight">
                        {currentJob.title}
                      </h2>
                      <div className="flex items-center justify-center gap-1.5 md:gap-2 flex-wrap mb-1">
                        <p className="text-sm md:text-base lg:text-lg font-semibold text-foreground">{currentJob.company}</p>
                        <span className="text-[10px] md:text-xs text-muted-foreground font-mono">#{currentJob.jobId}</span>
                        <div className="flex items-center gap-0.5 md:gap-1">
                          <Star className="h-3 w-3 md:h-3.5 md:w-3.5 fill-yellow-400 text-yellow-400" />
                          <span className="text-xs md:text-sm font-semibold">{currentJob.rating}</span>
                        </div>
                      </div>
                    </div>

                    {/* Location */}
                    <div className="flex items-center justify-center gap-1 md:gap-1.5 mb-2 md:mb-3 text-xs md:text-sm text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5 md:h-4 md:w-4" />
                      <span>{currentJob.location}</span>
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap justify-center gap-1.5 md:gap-2 mb-3 md:mb-4">
                      {currentJob.internal && (
                        <Badge variant="secondary" className="text-[10px] md:text-xs font-medium px-2 md:px-3 py-0.5 md:py-1.5 bg-blue-500/10 text-blue-700 border-blue-500/20">
                          Internal
                        </Badge>
                      )}
                      {currentJob.tags?.slice(0, 3).map((tag) => (
                        <Badge key={tag} variant="outline" className="text-[10px] md:text-xs font-medium px-2 md:px-3 py-0.5 md:py-1.5 bg-muted/50">
                          {tag}
                        </Badge>
                      ))}
                    </div>

                    {/* Metrics */}
                    <div className="flex items-center justify-center gap-4 md:gap-6 lg:gap-8 mb-3 md:mb-4 pb-3 md:pb-4 border-b">
                      <div className="flex flex-col items-center gap-1 md:gap-1.5">
                        <div className="h-10 w-10 md:h-12 md:w-12 rounded-full bg-primary/10 flex items-center justify-center">
                          <Users className="h-5 w-5 md:h-6 md:w-6 text-primary" />
                        </div>
                        <span className="text-sm md:text-base font-bold text-foreground">{currentJob.applicants}</span>
                        <span className="text-[9px] md:text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">APPLICANTS</span>
                      </div>
                      <div className="flex flex-col items-center gap-1 md:gap-1.5">
                        <div className="h-10 w-10 md:h-12 md:w-12 rounded-full bg-primary/10 flex items-center justify-center">
                          <Briefcase className="h-5 w-5 md:h-6 md:w-6 text-primary" />
                        </div>
                        <span className="text-sm md:text-base font-bold text-foreground">{currentJob.experience}</span>
                        <span className="text-[9px] md:text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">EXPERIENCE</span>
                      </div>
                      <div className="flex flex-col items-center gap-1 md:gap-1.5">
                        <div className="h-10 w-10 md:h-12 md:w-12 rounded-full bg-primary/10 flex items-center justify-center">
                          <Building2 className="h-5 w-5 md:h-6 md:w-6 text-primary" />
                        </div>
                        <span className="text-sm md:text-base font-bold text-foreground">{currentJob.workMode}</span>
                        <span className="text-[9px] md:text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">WORK MODE</span>
                      </div>
                    </div>

                    {/* Salary */}
                    <div className="text-center mb-3 md:mb-4 pb-3 md:pb-4 border-b">
                      <p className="text-[10px] md:text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 md:mb-2">
                        Compensation
                      </p>
                      <p className="text-2xl md:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                        ₹{currentJob.ctcRange}
                      </p>
                    </div>

                    {/* Description */}
                    <div className="mb-3 md:mb-4 pb-3 md:pb-4 border-b">
                      <p className="text-[10px] md:text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 md:mb-2">
                        About This Role
                      </p>
                      <p className="text-xs md:text-sm text-foreground leading-relaxed line-clamp-2">
                        {currentJob.description}
                      </p>
                    </div>

                    {/* Skills */}
                    {currentJob.skills && currentJob.skills.length > 0 && (
                      <div className="mb-2 md:mb-3">
                        <p className="text-[10px] md:text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 md:mb-2">
                          Required Skills
                        </p>
                        <div className="flex flex-wrap gap-1.5 md:gap-2 justify-center">
                          {currentJob.skills.slice(0, 4).map((skill) => (
                            <Badge key={skill} variant="secondary" className="text-[10px] md:text-xs font-medium px-2 md:px-3 py-0.5 md:py-1.5 bg-primary/5 text-primary border-primary/20">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-2 md:pt-3 border-t">
                      <div className="flex items-center gap-1.5 md:gap-2 text-[10px] md:text-xs text-muted-foreground">
                        <Clock className="h-3 w-3 md:h-3.5 md:w-3.5" />
                        <span>{currentJob.posted}</span>
                      </div>
                      <div className="flex items-center gap-1.5 md:gap-2">
                        <Badge variant="outline" className="text-[10px] md:text-xs">
                          {currentJob.type}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleSaveJob(currentJob.id);
                          }}
                          className={`h-6 w-6 md:h-7 md:w-7 p-0 ${savedJobs.has(currentJob.id) ? "text-primary" : ""}`}
                        >
                          {savedJobs.has(currentJob.id) ? (
                            <BookmarkCheck className="h-3.5 w-3.5 md:h-4 md:w-4" />
                          ) : (
                            <Bookmark className="h-3.5 w-3.5 md:h-4 md:w-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Right Sidebar - Desktop Only */}
          <div className="hidden lg:flex lg:col-span-3 flex-col gap-3 justify-center">
            <Card className="border shadow-sm">
              <CardContent className="p-4">
                <h3 className="text-sm font-semibold mb-3">Job Details</h3>
                <div className="space-y-2.5 text-sm">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span className="text-muted-foreground">{currentJob.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Briefcase className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span className="text-muted-foreground">{currentJob.experience}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span className="text-muted-foreground">{currentJob.workMode}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span className="text-muted-foreground">{currentJob.posted}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {currentJob.benefits && currentJob.benefits.length > 0 && (
              <Card className="border shadow-sm">
                <CardContent className="p-4">
                  <h3 className="text-sm font-semibold mb-3">Benefits</h3>
                  <div className="space-y-2">
                    {currentJob.benefits.map((benefit, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs text-muted-foreground">
                        <div className="h-1.5 w-1.5 rounded-full bg-primary shrink-0"></div>
                        <span>{benefit}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Action Buttons - Fixed Bottom */}
      <div className="flex-shrink-0 px-4 lg:px-6 py-2.5 md:py-3 lg:py-4 border-t bg-background" style={{ zIndex: 10 }}>
        <div className="flex items-center justify-center gap-4 md:gap-5 lg:gap-6">
          <Button
            variant="outline"
            size="lg"
            className="h-12 w-12 md:h-14 md:w-14 lg:h-16 lg:w-16 rounded-full border-2 border-red-200 hover:bg-red-50 hover:border-red-400 transition-all shadow-lg hover:shadow-xl"
            onClick={() => handleSwipe('left')}
          >
            <X className="h-6 w-6 md:h-7 md:w-7 text-red-500" />
          </Button>
          <Button
            variant="default"
            size="lg"
            className="h-14 w-14 md:h-16 md:w-16 lg:h-18 lg:w-18 rounded-full bg-gradient-to-br from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-xl hover:shadow-2xl transition-all"
            onClick={() => handleSwipe('right')}
          >
            <Heart className="h-7 w-7 md:h-8 md:w-8 fill-white" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default JobsSwipe;
