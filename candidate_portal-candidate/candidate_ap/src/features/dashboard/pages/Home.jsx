import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Search, Briefcase, GraduationCap, PlayCircle, MapPin, ShieldCheck, Star, Users, Clock, TrendingUp, Award, BookOpen, Zap, Building2, ArrowUpRight, ShieldAlert, CheckCircle2, ArrowUp, ArrowDown, Activity, PieChart, Bookmark, BarChart3, Calendar, GitBranch, Layers, Target, X, Video, Mic, Trophy } from "lucide-react";
import { PieChart as RechartsPieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend, Area, AreaChart, ComposedChart, Bar, Line, BarChart, LineChart, RadialBarChart, RadialBar } from "recharts";

import { dashboardAPI } from "../store/api/dashboardAPI";
import { jobsAPI } from "../../jobs/store/api/jobsAPI";
import { learnAPI } from "../../learn/store/api/learnAPI";
import { useState, useEffect } from "react";
import LearnPaymentDialog from "@/components/LearnPaymentDialog";

import React from "react";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Home Component Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 text-center">
          <h2 className="text-xl font-bold text-red-600 mb-2">Something went wrong</h2>
          <p className="text-muted-foreground mb-4">We encountered an error loading the dashboard.</p>
          <Button onClick={() => window.location.reload()}>Refresh Page</Button>
          <pre className="mt-4 p-4 bg-muted text-xs text-left overflow-auto max-w-lg mx-auto rounded">
            {this.state.error?.toString()}
          </pre>
        </div>
      );
    }

    return this.props.children;
  }
}

const Home = () => {
  const { auth, verify } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [appliedJobs, setAppliedJobs] = useState([]);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [featuredCourses, setFeaturedCourses] = useState([]);
  const [applicationModal, setApplicationModal] = useState({ isOpen: false, job: null });
  // Payment states
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedItemType, setSelectedItemType] = useState(null);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    totalExperience: "",
    expectedCTC: "",
    noticePeriod: "",
    linkedinProfile: "",
    coverLetter: "",
    resume: null
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const stats = await dashboardAPI.getStats();
        setDashboardData(stats);

        // Fetch tracking data
        const applicationsRes = await jobsAPI.getApplications();
        if (applicationsRes.success && applicationsRes.data) {
          setAppliedJobs(applicationsRes.data);
        } else {
          setAppliedJobs([]);
        }

        const enrollmentsRes = await learnAPI.getEnrolledItems();
        if (enrollmentsRes.success && enrollmentsRes.data) {
          setEnrolledCourses(enrollmentsRes.data);
        } else {
          setEnrolledCourses([]);
        }

        // Fetch real featured courses (limit to top 3)
        const coursesResponse = await learnAPI.getCourses();
        if (coursesResponse.success) {
          setFeaturedCourses(coursesResponse.data.slice(0, 3));
        }
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
        // Ensure arrays are empty on error
        setAppliedJobs([]);
        setEnrolledCourses([]);
        setFeaturedCourses([]);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const handleApplyClick = (job) => {
    setApplicationModal({ isOpen: true, job });
    setFormData({ ...formData, fullName: auth.user?.fullName || "", email: auth.user?.email || "" });
  };

  const handleCloseModal = () => {
    setApplicationModal({ isOpen: false, job: null });
    setFormData({
      fullName: "",
      email: "",
      phone: "",
      totalExperience: "",
      expectedCTC: "",
      noticePeriod: "",
      linkedinProfile: "",
      coverLetter: "",
      resume: null
    });
  };

  const handleSubmitApplication = async (e) => {
    e.preventDefault();

    // Validation: Either Resume or Cover Letter must be provided
    if (!formData.resume && !formData.coverLetter.trim()) {
      toast({
        title: "Error",
        description: "Please provide either your Resume or a Cover Letter to proceed.",
        variant: "destructive"
      });
      return;
    }

    try {
      setLoading(true);
      const response = await jobsAPI.applyToJob(applicationModal.job.id, {
        notes: formData.coverLetter,
      });

      toast({
        title: "Application submitted successfully!",
        description: `You have applied for ${applicationModal.job.title} at ${applicationModal.job.company}`
      });

      // Refresh applications and stats
      try {
        const [refreshedApps, refresedStats] = await Promise.all([
          jobsAPI.getApplications(),
          dashboardAPI.getStats()
        ]);

        if (refreshedApps.success && Array.isArray(refreshedApps.data)) {
          setAppliedJobs(refreshedApps.data);
        } else {
          setAppliedJobs([]);
        }

        if (refresedStats) {
          setDashboardData(refresedStats);
        }
      } catch (refreshError) {
        console.error("Failed to refresh dashboard data after application:", refreshError);
      }

      handleCloseModal();
    } catch (error) {
      console.error("Failed to submit application:", error);
      toast({
        title: "Error",
        description: error.response?.data?.error || error.message || "Failed to submit application",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEnrollCourse = async (course) => {
    const itemType = course.type?.toLowerCase() || 'course';

    // Check if already enrolled (normalize ID check)
    const isEnrolled = Array.isArray(enrolledCourses) && enrolledCourses.find(c => String(c.itemId) === String(course.id));
    if (isEnrolled) {
      toast({
        title: "Info",
        description: `You are already enrolled in "${course.title}"`
      });
      return;
    }

    // Handle Paid Courses via Razorpay
    if (course.price && course.price > 0) {
      setSelectedItem(course);
      setSelectedItemType(itemType);
      setPaymentDialogOpen(true);
      return;
    }

    // Handle Free Courses directly
    try {
      const response = await learnAPI.enrollInItem(itemType, course.id, course);
      if (response.success) {
        setEnrolledCourses([...enrolledCourses, response.data]);
        toast({
          title: "Success",
          description: `Successfully enrolled in "${course.title}"`
        });

        // Refresh dashboard stats to maintain consistency
        const stats = await dashboardAPI.getStats();
        setDashboardData(stats);
      }
    } catch (err) {
      toast({
        title: "Error",
        description: err.message || "Failed to enroll. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handlePaymentSuccess = async (enrollmentData) => {
    if (enrollmentData) {
      setEnrolledCourses(prev => [...prev, enrollmentData]);

      // Refresh dashboard stats after payment
      try {
        const stats = await dashboardAPI.getStats();
        setDashboardData(stats);
      } catch (err) {
        console.error("Failed to refresh stats:", err);
      }
    }
    setPaymentDialogOpen(false);
    setSelectedItem(null);
  };

  const handleSimulateProgress = async (enrollmentId) => {
    try {
      const course = enrolledCourses.find(c => c.id === enrollmentId);
      const currentProgress = course?.progress || 0;
      const newProgress = Math.min(100, currentProgress + 10);

      const result = await learnAPI.updateProgress(enrollmentId, newProgress);
      setEnrolledCourses(prev => prev.map(c => c.id === enrollmentId ? { ...c, progress: result.progress } : c));
      toast({
        title: "Success",
        description: `Progress updated to ${result.progress}%`
      });
    } catch (err) {
      console.error("Failed to update progress", err);
      toast({
        title: "Error",
        description: "Failed to update progress on server",
        variant: "destructive"
      });
    }
  };

  // Application Status Distribution (Derive from appliedJobs for real-time updates)
  const statusCounts = Array.isArray(appliedJobs) ? appliedJobs.reduce((acc, job) => {
    const rawStatus = job?.status;
    const status = rawStatus ? String(rawStatus).toLowerCase() : 'applied';

    if (status.includes('review') || status.includes('screening')) acc.underReview++;
    else if (status.includes('interview')) acc.interview++;
    else if (status.includes('reject')) acc.rejected++;
    else acc.applied++;
    return acc;
  }, { underReview: 0, interview: 0, applied: 0, rejected: 0 }) : { underReview: 0, interview: 0, applied: 0, rejected: 0 };

  const applicationStatusData = [
    { name: "Under Review", value: statusCounts.underReview, color: "#3b82f6" },
    { name: "Interview Scheduled", value: statusCounts.interview, color: "#10b981" },
    { name: "Applied", value: statusCounts.applied, color: "#f59e0b" },
    { name: "Rejected", value: statusCounts.rejected, color: "#ef4444" }
  ];

  // Application Pipeline Stats (Derive from appliedJobs)
  const totalApps = Array.isArray(appliedJobs) ? appliedJobs.length : 0;

  const getJobStatus = (job) => {
    return job?.status ? String(job.status).toLowerCase() : '';
  };

  const pipelineStats = [
    { stage: "Applied", count: totalApps, total: totalApps, color: "bg-blue-500" },
    {
      stage: "Screening", count: Array.isArray(appliedJobs) ? appliedJobs.filter(j => {
        const s = getJobStatus(j);
        return ['screening', 'assessment', 'interview', 'offer', 'accepted'].some(st => s.includes(st));
      }).length : 0, total: totalApps, color: "bg-cyan-500"
    },
    {
      stage: "Assessment", count: Array.isArray(appliedJobs) ? appliedJobs.filter(j => {
        const s = getJobStatus(j);
        return ['assessment', 'interview', 'offer', 'accepted'].some(st => s.includes(st));
      }).length : 0, total: totalApps, color: "bg-purple-500"
    },
    {
      stage: "Interview", count: Array.isArray(appliedJobs) ? appliedJobs.filter(j => {
        const s = getJobStatus(j);
        return ['interview', 'offer', 'accepted'].some(st => s.includes(st));
      }).length : 0, total: totalApps, color: "bg-green-500"
    },
    {
      stage: "Offer", count: Array.isArray(appliedJobs) ? appliedJobs.filter(j => {
        const s = getJobStatus(j);
        return ['offer', 'accepted'].some(st => s.includes(st));
      }).length : 0, total: totalApps, color: "bg-orange-500"
    }
  ];

  // Row 1 Stats (Dynamic derivation)
  const row1Stats = [
    { label: "Active Applications", value: totalApps || "0", change: null, trend: null, icon: Briefcase, color: "text-green-500", bgColor: "bg-green-500/10" },
    { label: "Interviews Scheduled", value: statusCounts?.interview || "0", change: null, trend: null, icon: Users, color: "text-purple-500", bgColor: "bg-purple-500/10" },
    { label: "Offers Received", value: pipelineStats?.find(s => s.stage === "Offer")?.count || "0", change: null, trend: null, icon: Award, color: "text-orange-500", bgColor: "bg-orange-500/10" },
    { label: "Profile Views", value: dashboardData?.profileViews || "0", change: null, trend: null, icon: TrendingUp, color: "text-yellow-500", bgColor: "bg-yellow-500/10" }
  ];

  // Row 2 Stats (Dynamic derivation from backend counts)
  const row2Stats = [
    { label: "Courses Enrolled", value: dashboardData?.coursesEnrolled || "0", icon: GraduationCap, color: "text-purple-600", bgColor: "bg-purple-600/10" },
    { label: "Webinars Joined", value: dashboardData?.webinarsRegistered || "0", icon: Video, color: "text-blue-600", bgColor: "bg-blue-600/10" },
    { label: "Hackathons", value: dashboardData?.eventsRegistered || "0", icon: Trophy, color: "text-orange-600", bgColor: "bg-orange-600/10" },
    { label: "Podcasts", value: dashboardData?.podcastsListened || "0", icon: Mic, color: "text-red-600", bgColor: "bg-red-600/10" }
  ];

  // Row 3 Stats (Merged Tests, Certs, and Assessments)
  const row3Stats = [
    { label: "Tests Completed", value: dashboardData?.testsCompleted ?? "0", icon: CheckCircle2, color: "text-green-600", bgColor: "bg-green-600/10" },
    { label: "Certifications", value: dashboardData?.certifications ?? "0", icon: Award, color: "text-indigo-600", bgColor: "bg-indigo-600/10" },
    { label: "QwikHire Test", value: "", icon: PlayCircle, color: "text-primary", bgColor: "bg-primary/10", onClick: () => navigate("/redirect/exam?type=qwikhire"), isAction: true },
    { label: "Voice Screening", value: "", icon: Mic, color: "text-blue-600", bgColor: "bg-blue-600/10", onClick: () => navigate("/redirect/exam?type=voice"), isAction: true }
  ];

  // Weekly Activity
  const weeklyActivityData = [
    { day: "Mon", applications: 2, views: 15 },
    { day: "Tue", applications: 1, views: 20 },
    { day: "Wed", applications: 0, views: 18 },
    { day: "Thu", applications: 3, views: 25 },
    { day: "Fri", applications: 1, views: 22 },
    { day: "Sat", applications: 0, views: 10 },
    { day: "Sun", applications: 1, views: 12 }
  ];

  // Monthly Application Trend
  const monthlyTrendData = [
    { month: "Jan", applications: 5, interviews: 1, offers: 0 },
    { month: "Feb", applications: 8, interviews: 2, offers: 1 },
    { month: "Mar", applications: 6, interviews: 3, offers: 0 },
    { month: "Apr", applications: 10, interviews: 2, offers: 1 },
    { month: "May", applications: 8, interviews: 4, offers: 1 },
    { month: "Jun", applications: 12, interviews: 3, offers: 2 }
  ];

  const featuredCoursesPlaceholder = [
    { id: 1, title: "Advanced React & Next.js Masterclass", instructor: "Sarah Johnson", rating: 4.9, enrolledAt: null, duration: 8, level: "Advanced", price: 999, type: "Course" },
    { id: 2, title: "System Design for Tech Interviews", instructor: "Michael Chen", rating: 4.8, enrolledAt: null, duration: 6, level: "Intermediate", price: 799, type: "Course" },
    { id: 3, title: "AI & Machine Learning Bootcamp", host: "Dr. Priya Sharma", rating: 4.9, registrations: 15400, capacity: 20000, duration: 90, price: 0, type: "Webinar" }
  ];

  const jobUpdates = [
    { id: 1, title: "Senior Frontend Developer", company: "Tech Corp", logo: "TC", location: "Remote", workMode: "Remote", ctcRange: "15 - 25 LPA", type: "Full-time" },
    { id: 2, title: "Product Designer", company: "Design Studio", logo: "DS", location: "Bangalore", workMode: "Hybrid", ctcRange: "12 - 18 LPA", type: "Full-time" },
    { id: 3, title: "Marketing Manager", company: "StartupXYZ", logo: "SX", location: "Mumbai", workMode: "Onsite", ctcRange: "10 - 15 LPA", type: "Full-time" }
  ];

  const topCompanies = [
    { name: "Google", logo: "GO" },
    { name: "Microsoft", logo: "MS" },
    { name: "Amazon", logo: "AZ" },
    { name: "Meta", logo: "ME" },
    { name: "Apple", logo: "AP" },
    { name: "Netflix", logo: "NF" }
  ];

  const careerInsights = [
    { title: "How to Ace Technical Interviews in 2025", readTime: "5 min read", category: "Interview Prep" },
    { title: "Top 10 Skills Employers Are Looking For", readTime: "7 min read", category: "Career Growth" },
    { title: "Remote Work: Best Practices for Success", readTime: "4 min read", category: "Productivity" }
  ];

  const trendingSkills = [
    { name: "React.js", growth: "+45%" },
    { name: "Python", growth: "+38%" },
    { name: "System Design", growth: "+52%" },
    { name: "Cloud Computing", growth: "+41%" },
    { name: "AI/ML", growth: "+67%" },
    { name: "TypeScript", growth: "+33%" }
  ];

  return (
    <ErrorBoundary>
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="w-full md:px-4 lg:px-6 xl:px-8 px-3 py-2">
          {/* Header */}
          <div className="mb-2">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h1 className="text-xl md:text-2xl lg:text-3xl font-semibold text-foreground">
                  Good morning, {auth.user?.fullName || "there"}
                </h1>
                <p className="text-muted-foreground text-xs md:text-sm mt-0.5">Discover opportunities that match your profile</p>
              </div>
            </div>
            <div className="relative max-w-2xl">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
              <Input placeholder="Search jobs, courses, or events..." className="pl-10 h-9 bg-muted/50 border-0 focus-visible:ring-1 focus-visible:ring-primary/20 text-sm" />
            </div>
          </div>

          {/* Verify Banner */}
          {verify.status !== "verified" && (
            <div className="bg-primary/5 border border-primary/20 rounded-lg p-2 mb-2 flex items-center gap-2">
              <div className="p-1.5 rounded-full bg-primary/10 shrink-0">
                <ShieldCheck className="h-4 w-4 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-sm mb-0.5">{verify.status === "not_started" ? "Complete Verification" : "Verification Pending"}</h3>
                <p className="text-xs text-muted-foreground">{verify.status === "not_started" ? "Unlock premium features" : "Under review"}</p>
              </div>
              {verify.status === "not_started" && (
                <Button onClick={() => navigate("/verify")} size="sm" className="shrink-0 h-7 text-xs font-medium">Verify Now</Button>
              )}
            </div>
          )}

          {/* ROW 1: Active Applications, Interviews Scheduled, Offers Received, Saved Jobs */}
          <div className="mb-2">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {row1Stats.map((stat) => (
                <Card key={stat.label} className="border hover:shadow-sm transition-all">
                  <CardContent className="p-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className={`p-2 rounded-md ${stat.bgColor}`}>
                        <stat.icon className={`h-5 w-5 ${stat.color}`} />
                      </div>
                      <Badge variant="secondary" className={`text-xs h-5 px-2 ${stat.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                        {stat.trend === 'up' ? <ArrowUp className="h-3 w-3 inline mr-0.5" /> : <ArrowDown className="h-3 w-3 inline mr-0.5" />}
                        {stat.change}
                      </Badge>
                    </div>
                    <p className="text-2xl md:text-3xl font-bold">{stat.value}</p>
                    <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* ROW 2: Courses Enrolled, Webinars, Hackathons, Podcasts */}
          <div className="mb-2">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              {row2Stats.map((stat) => (
                <Card key={stat.label} className="border hover:shadow-sm transition-all">
                  <CardContent className="p-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className={`p-2 rounded-md ${stat.bgColor}`}>
                        <stat.icon className={`h-5 w-5 ${stat.color}`} />
                      </div>
                      <Badge variant="secondary" className={`text-[10px] h-4 px-1.5 ${stat.color} bg-background border`}>
                        Active
                      </Badge>
                    </div>
                    <p className="text-2xl md:text-3xl font-bold">{stat.value}</p>
                    <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* ROW 3: Tests, Certs, QwikHire, Voice Screening */}
          <div className="mb-2">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              {row3Stats.map((stat) => (
                <Card
                  key={stat.label}
                  className={`border hover:shadow-sm transition-all ${stat.isAction ? 'cursor-pointer hover:border-primary/50' : ''}`}
                  onClick={stat.onClick}
                >
                  <CardContent className="p-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className={`p-2 rounded-md ${stat.bgColor}`}>
                        <stat.icon className={`h-5 w-5 ${stat.color}`} />
                      </div>
                      <Badge variant="secondary" className={`text-[10px] h-4 px-1.5 ${stat.color} bg-background border`}>
                        Active
                      </Badge>
                    </div>
                    <p className="text-2xl md:text-3xl font-bold">{stat.value || "0"}</p>
                    <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* ROW 3: Weekly Applications, Monthly Trends, 6-Month Trend */}
          <div className="mb-3 grid grid-cols-1 md:grid-cols-3 gap-2">
            {/* Weekly Applications */}
            <Card className="border">
              <CardHeader className="p-2 pb-1">
                <CardTitle className="text-sm flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-primary" />
                  Weekly Applications
                </CardTitle>
              </CardHeader>
              <CardContent className="p-2 pt-0">
                <div className="h-40">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={[
                      { day: "Mon", count: 2 },
                      { day: "Tue", count: 1 },
                      { day: "Wed", count: 0 },
                      { day: "Thu", count: 3 },
                      { day: "Fri", count: 1 },
                      { day: "Sat", count: 0 },
                      { day: "Sun", count: 1 }
                    ]}>
                      <XAxis dataKey="day" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip contentStyle={{ fontSize: '11px' }} />
                      <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Monthly Trends */}
            <Card className="border">
              <CardHeader className="p-2 pb-1">
                <CardTitle className="text-sm flex items-center gap-1.5">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  Monthly Trends
                </CardTitle>
              </CardHeader>
              <CardContent className="p-2 pt-0">
                <div className="h-40">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={[
                      { month: "Jan", count: 5 },
                      { month: "Feb", count: 8 },
                      { month: "Mar", count: 6 },
                      { month: "Apr", count: 10 },
                      { month: "May", count: 8 },
                      { month: "Jun", count: 12 }
                    ]}>
                      <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip contentStyle={{ fontSize: '11px' }} />
                      <Line type="monotone" dataKey="count" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* 6-Month Trend */}
            <Card className="border">
              <CardHeader className="p-2 pb-1">
                <CardTitle className="text-sm flex items-center gap-1.5">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  6-Month Trend
                </CardTitle>
              </CardHeader>
              <CardContent className="p-2 pt-0">
                <div className="h-40">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={monthlyTrendData}>
                      <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip contentStyle={{ fontSize: '11px' }} />
                      <Legend wrapperStyle={{ fontSize: '10px' }} />
                      <Bar dataKey="applications" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                      <Line type="monotone" dataKey="interviews" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="offers" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* ROW 4: Application Pipeline, Application Status */}
          <div className="mb-3 grid grid-cols-1 md:grid-cols-2 gap-2">
            {/* Application Pipeline */}
            <Card className="border">
              <CardHeader className="p-2 pb-1">
                <CardTitle className="text-sm flex items-center gap-1.5">
                  <GitBranch className="h-4 w-4 text-primary" />
                  Application Pipeline
                </CardTitle>
                <CardDescription className="text-xs">Track your application progress through each stage</CardDescription>
              </CardHeader>
              <CardContent className="p-2 pt-0">
                <div className="space-y-2">
                  {pipelineStats.map((item) => (
                    <div key={item.stage}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium">{item.stage}</span>
                        <span className="text-xs text-muted-foreground">{item.count} / {item.total}</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div className={`h-2 rounded-full ${item.color} transition-all`} style={{ width: `${item.total > 0 ? (item.count / item.total) * 100 : 0}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Application Status */}
            <Card className="border">
              <CardHeader className="p-2 pb-1">
                <CardTitle className="text-sm flex items-center gap-1.5">
                  <PieChart className="h-4 w-4 text-primary" />
                  Application Status
                </CardTitle>
              </CardHeader>
              <CardContent className="p-2 pt-0">
                <div className="h-36">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPieChart>
                      <Pie data={applicationStatusData} cx="50%" cy="50%" innerRadius={30} outerRadius={55} paddingAngle={0} dataKey="value">
                        {applicationStatusData.map((entry, index) => (<Cell key={`cell-${index}`} fill={entry.color} />))}
                      </Pie>
                      <Tooltip contentStyle={{ fontSize: '11px' }} />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-x-2 gap-y-2 mt-2 px-8">
                  {applicationStatusData.map((item) => (
                    <div key={item.name} className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }}></div>
                      <span className="text-xs text-muted-foreground truncate">{item.name}: {item.value}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-2">
            {/* Left Column */}
            <div className="lg:col-span-8 space-y-2">

              {/* Featured Learning */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold flex items-center gap-1.5">
                    <TrendingUp className="h-4 w-4 text-primary" />
                    Featured Learning
                  </h2>
                  <Button variant="ghost" size="sm" onClick={() => navigate("/learn")} className="text-primary text-xs h-7">See all</Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  {(Array.isArray(featuredCourses) && featuredCourses.length > 0 ? featuredCourses : featuredCoursesPlaceholder).map((course) => (
                    <Card key={course.id} className="border hover:shadow-md transition-all cursor-pointer group overflow-hidden">
                      <div className="h-20 bg-gradient-to-br from-primary/20 via-primary/10 to-primary/5 flex items-center justify-center">
                        <GraduationCap className="h-8 w-8 text-primary/40 group-hover:scale-110 transition-transform" />
                      </div>
                      <CardContent className="p-2 space-y-1">
                        <div className="flex items-start justify-between gap-1.5">
                          <Badge variant={course.type === "Webinar" ? "default" : "secondary"} className="text-xs shrink-0 h-4">{course.type || 'Course'}</Badge>
                          <div className="flex items-center gap-0.5">
                            <Star className="h-2.5 w-2.5 fill-yellow-400 text-yellow-400" />
                            <span className="text-xs font-medium">{course.rating || 4.5}</span>
                          </div>
                        </div>
                        <h3 className="font-semibold text-xs line-clamp-2 leading-snug">{course.title}</h3>
                        <p className="text-xs text-muted-foreground truncate">{course.instructor || course.host || 'Expert Instructor'}</p>
                        <div className="flex items-center justify-between pt-1">
                          <span className="font-semibold text-xs">{course.price === 0 ? "Free" : `₹${course.price}`}</span>
                          <Button
                            size="sm"
                            className="h-6 text-xs px-2"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEnrollCourse(course);
                            }}
                            disabled={Array.isArray(enrolledCourses) && enrolledCourses.find(c => String(c.itemId) === String(course.id))}
                          >
                            {(Array.isArray(enrolledCourses) && enrolledCourses.find(c => String(c.itemId) === String(course.id))) ? "Enrolled" : (course.type === "Webinar" ? "Register" : "Enroll")}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Fake Offer Detection */}
              <div onClick={() => navigate("/fake-offer-detection")} className="bg-gradient-to-br from-red-500/5 via-orange-500/5 to-yellow-500/5 border-2 border-red-500/20 rounded-lg p-2.5 cursor-pointer hover:shadow-lg hover:border-red-500/30 transition-all group relative overflow-hidden">
                <div className="absolute top-0 right-0 w-20 h-20 bg-red-500/5 rounded-full blur-3xl"></div>
                <div className="relative flex items-start gap-2">
                  <div className="p-1.5 rounded-xl bg-red-500/10 shrink-0 group-hover:scale-110 transition-transform">
                    <ShieldAlert className="h-4 w-4 text-red-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <h3 className="font-semibold text-sm">Fake Offer Letter Detection</h3>
                      <Badge variant="destructive" className="text-xs h-4">NEW</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mb-1.5">Protect yourself from job scams. Upload and verify the authenticity of your offer letter with AI-powered analysis.</p>
                    <div className="flex flex-wrap gap-1.5 text-xs">
                      <span className="flex items-center gap-0.5 text-muted-foreground">
                        <CheckCircle2 className="h-2.5 w-2.5 text-green-600" />Document Analysis
                      </span>
                      <span className="flex items-center gap-0.5 text-muted-foreground">
                        <CheckCircle2 className="h-2.5 w-2.5 text-green-600" />Company Verification
                      </span>
                      <span className="flex items-center gap-0.5 text-muted-foreground">
                        <CheckCircle2 className="h-2.5 w-2.5 text-green-600" />Instant Results
                      </span>
                    </div>
                  </div>
                  <ArrowUpRight className="h-3.5 w-3.5 text-red-600 shrink-0 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </div>
              </div>

              {/* Latest Jobs */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold">Latest Jobs</h2>
                  <Button variant="ghost" size="sm" onClick={() => navigate("/jobs")} className="text-primary text-xs h-7">View all</Button>
                </div>
                <div className="space-y-3">
                  {jobUpdates.map((job) => (
                    <div key={job.id} className="border rounded-lg p-3 hover:shadow-md hover:border-primary/20 transition-all cursor-pointer">
                      <div className="flex items-start gap-3">
                        <Avatar className="h-9 w-9 shrink-0 border">
                          <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">{job.logo}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-sm line-clamp-1 mb-0.5">{job.title}</h3>
                          <p className="text-xs text-muted-foreground mb-1.5">{job.company}</p>
                          <div className="flex flex-wrap gap-2 text-xs">
                            <span className="text-muted-foreground flex items-center gap-0.5">
                              <MapPin className="h-3 w-3" />{job.location}
                            </span>
                            <span className="text-muted-foreground">•</span>
                            <span className="text-muted-foreground">{job.workMode}</span>
                            <span className="text-muted-foreground">•</span>
                            <span className="font-medium text-foreground">₹{job.ctcRange}</span>
                          </div>
                        </div>
                        <Button size="sm" className="shrink-0 h-7 text-xs px-3" onClick={() => handleApplyClick(job)}>Apply</Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>


            </div>

            {/* Right Sidebar */}
            <div className="lg:col-span-4 space-y-2">



              {/* Top Companies */}
              <div className="space-y-1.5">
                <h2 className="text-sm font-semibold flex items-center gap-1.5">
                  <Building2 className="h-4 w-4 text-primary" />
                  Top Companies Hiring
                </h2>
                <div className="grid grid-cols-3 lg:grid-cols-2 gap-1.5">
                  {topCompanies.map((company) => (
                    <div key={company.name} className="aspect-square border rounded-lg flex items-center justify-center hover:shadow-md hover:border-primary/30 transition-all cursor-pointer bg-muted/30">
                      <div className="text-center p-1">
                        <div className="h-9 w-9 mx-auto rounded-lg border-2 bg-gradient-to-br from-primary/20 via-primary/10 to-primary/5 flex items-center justify-center mb-1">
                          <span className="text-xs font-bold text-primary">{company.logo}</span>
                        </div>
                        <p className="text-xs font-medium line-clamp-1">{company.name}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Sections */}
          <div className="mt-2 space-y-2">
            {/* Career Insights */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4 text-primary" />
                  Career Insights
                </h2>
                <Button variant="ghost" size="sm" className="text-primary text-xs h-7">See all</Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                {careerInsights.map((insight, index) => (
                  <div key={index} className="border rounded-lg p-2 hover:shadow-sm hover:border-primary/20 transition-all cursor-pointer group">
                    <Badge variant="secondary" className="text-xs mb-1 h-4">{insight.category}</Badge>
                    <h3 className="font-medium text-xs line-clamp-2 mb-1 group-hover:text-primary transition-colors">{insight.title}</h3>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="flex items-center gap-0.5"><Clock className="h-2.5 w-2.5" />{insight.readTime}</span>
                      <ArrowUpRight className="h-2.5 w-2.5 group-hover:text-primary transition-colors" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Trending Skills */}
            <div className="space-y-1.5">
              <h2 className="text-sm font-semibold flex items-center gap-1.5">
                <Zap className="h-4 w-4 text-primary" />
                Trending Skills
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-1.5">
                {trendingSkills.map((skill, index) => (
                  <div key={index} className="border rounded-lg p-2 hover:shadow-sm hover:border-primary/20 transition-all cursor-pointer bg-gradient-to-br from-background to-primary/5">
                    <p className="font-medium text-xs mb-0.5">{skill.name}</p>
                    <Badge variant="default" className="text-xs bg-green-500/10 text-green-600 border-green-500/20 h-4">{skill.growth}</Badge>
                  </div>
                ))}
              </div>
            </div>


          </div>
          {/* Tracking Sections */}
          <div className="flex flex-col gap-2 mt-2">
            {/* Applied Jobs Tracking */}
            <Card className="border">
              <CardHeader className="p-3 pb-1">
                <CardTitle className="text-sm flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Briefcase className="h-4 w-4 text-primary" />
                    Your Applications
                  </div>
                  {appliedJobs.length > 0 && <Badge variant="secondary" className="text-[10px]">{appliedJobs.length} Active</Badge>}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-3">
                {Array.isArray(appliedJobs) && appliedJobs.length > 0 ? (
                  <div className="flex flex-col gap-2">
                    {appliedJobs.map((app, idx) => {
                      if (!app) return null;
                      const job = app.job || {};
                      const appliedDate = app.created_at ? new Date(app.created_at).toLocaleDateString() : 'N/A';

                      // Safe company initials extraction
                      const getCompanyInitials = (name) => {
                        return name && typeof name === 'string' ? name.substring(0, 2).toUpperCase() : "JB";
                      };

                      return (
                        <div key={idx} className="flex flex-col md:flex-row md:items-center p-3 bg-muted/20 hover:bg-muted/30 rounded-lg border border-primary/5 transition-colors gap-4">
                          <div className="flex items-center gap-4 shrink-0">
                            <div className="h-10 w-10 rounded-lg bg-background border shadow-sm flex items-center justify-center text-sm font-bold text-primary shrink-0">
                              {job.logo || getCompanyInitials(job.company)}
                            </div>
                            <div className="w-[280px] shrink-0">
                              <p className="text-sm font-semibold text-foreground truncate">{job.title || "Applied Position"}</p>
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                                <span className="text-[11px] font-medium text-muted-foreground truncate max-w-[120px]">{job.company || "Company"}</span>
                                <span className="text-[10px] text-muted-foreground/60">•</span>
                                <span className="text-[11px] text-muted-foreground flex items-center gap-0.5">
                                  <MapPin className="h-3 w-3" /> {job.location || "Remote"}
                                </span>
                                <span className="text-[10px] text-muted-foreground/60">•</span>
                                <span className="text-[11px] text-muted-foreground flex items-center gap-0.5">
                                  <Calendar className="h-3 w-3" /> {appliedDate}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Detailed Pipeline Stages - Vertically Aligned */}
                          <div className="hidden lg:flex flex-col items-start gap-2 flex-1 border-l border-primary/10 pl-12">
                            <p className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground/60">Hiring Pipeline</p>
                            <div className="flex items-center w-full max-w-[350px]">
                              {[
                                { label: "Applied", active: true },
                                { label: "Review", active: app.status?.toLowerCase().includes('review') },
                                { label: "Interview", active: app.status?.toLowerCase().includes('interview') },
                                { label: "Offer", active: app.status?.toLowerCase().includes('offer') || app.status?.toLowerCase().includes('accept') }
                              ].map((stage, sIdx, arr) => (
                                <div key={sIdx} className="flex items-center flex-1 last:flex-none">
                                  <div className="flex flex-col items-center gap-1">
                                    <div className={`h-2 w-2 rounded-full ${stage.active ? 'bg-primary ring-2 ring-primary/20' : 'bg-muted'}`}></div>
                                    <span className={`text-[9px] font-bold uppercase tracking-tighter ${stage.active ? 'text-primary' : 'text-muted-foreground/40'}`}>
                                      {stage.label}
                                    </span>
                                  </div>
                                  {sIdx < arr.length - 1 && (
                                    <div className={`h-[1px] flex-1 mx-2 ${stage.active && arr[sIdx + 1].active ? 'bg-primary' : 'bg-muted/50'}`}></div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="flex flex-col items-end shrink-0 ml-auto pt-2 md:pt-0 border-t md:border-t-0">
                            <Badge variant="outline" className="text-[10px] font-bold px-2 py-0 h-6 bg-primary/10 text-primary border-primary/20 uppercase tracking-tighter">
                              {app.status || 'Applied'}
                            </Badge>
                            <p className="text-[9px] text-muted-foreground/70 mt-1 font-medium italic">
                              {app.status?.toLowerCase().includes('interview') ? 'Next Step: Remote Interview' : 'Next Step: Profile Screening'}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-6 text-center border-2 border-dashed rounded-lg bg-muted/5">
                    <Briefcase className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground">You haven't applied to any jobs yet.</p>
                    <Button variant="link" size="sm" onClick={() => navigate("/jobs")} className="text-[10px] h-auto p-0 mt-1">Browse Jobs</Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Enrolled Courses Tracking */}
            <Card className="border">
              <CardHeader className="p-3 pb-1">
                <CardTitle className="text-sm flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <GraduationCap className="h-4 w-4 text-primary" />
                    Your Learning
                  </div>
                  {enrolledCourses.length > 0 && <Badge variant="secondary" className="text-[10px]">{enrolledCourses.length} Enrolled</Badge>}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-3">
                {Array.isArray(enrolledCourses) && enrolledCourses.length > 0 ? (
                  <div className="flex flex-col gap-2">
                    {enrolledCourses.map((enrollment, idx) => {
                      const enrolledDate = enrollment.enrolledAt ? new Date(enrollment.enrolledAt).toLocaleDateString() : 'N/A';
                      return (
                        <div key={idx} className="flex flex-col md:flex-row md:items-center p-3 bg-muted/20 hover:bg-muted/30 rounded-lg border border-primary/5 transition-colors gap-4">
                          <div className="flex items-center gap-4 shrink-0">
                            <div className="h-10 w-10 rounded-lg bg-background border shadow-sm flex items-center justify-center text-primary/40 shrink-0">
                              <BookOpen className="h-5 w-5" />
                            </div>
                            <div className="w-[280px] shrink-0">
                              <p className="text-sm font-semibold text-foreground truncate">{enrollment.itemTitle || "Enrolled Course"}</p>
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                                <Badge variant="secondary" className="text-[9px] h-4 px-1.5 uppercase font-bold tracking-tight bg-primary/5 text-primary">
                                  {enrollment.itemType || 'Course'}
                                </Badge>
                                <span className="text-[10px] text-muted-foreground/60">•</span>
                                <span className="text-[11px] text-muted-foreground flex items-center gap-0.5">
                                  <Calendar className="h-3 w-3" /> {enrolledDate}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Progress Indicator - Vertically Aligned */}
                          <div className="flex-1 flex flex-col items-start justify-center border-l border-primary/10 pl-12 hidden sm:block">
                            <div className="w-full max-w-[250px]">
                              <div className="flex items-center justify-between mb-1" onClick={() => handleSimulateProgress(enrollment.id)} title="Click to simulate progress">
                                <span className="text-[10px] font-bold text-muted-foreground/70 uppercase">Progress</span>
                                <span className="text-[10px] font-bold text-primary">{enrollment.progress || 0}%</span>
                              </div>
                              <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden cursor-pointer" onClick={() => handleSimulateProgress(enrollment.id)}>
                                <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${enrollment.progress || 0}%` }}></div>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-col items-end shrink-0 ml-auto pt-2 md:pt-0 border-t md:border-t-0">
                            <Badge variant="outline" className="text-[10px] font-bold px-2 py-0 h-6 bg-green-50 text-green-600 border-green-200 uppercase tracking-tighter">
                              {enrollment.status || 'Active'}
                            </Badge>
                            <Button
                              variant="link"
                              className="h-auto p-0 text-[10px] text-primary hover:no-underline font-semibold mt-0.5"
                              onClick={() => navigate(`/learn/${enrollment.itemId || 'current'}`)}
                            >
                              Continue Learning <ArrowUpRight className="h-2.5 w-2.5 ml-0.5" />
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-6 text-center border-2 border-dashed rounded-lg bg-muted/5">
                    <GraduationCap className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground">You haven't enrolled in any courses yet.</p>
                    <Button variant="link" size="sm" onClick={() => navigate("/learn")} className="text-[10px] h-auto p-0 mt-1">Browse Courses</Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Application Modal */}
          {applicationModal.isOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
              <Card className="w-full max-w-lg shadow-xl animate-in fade-in zoom-in-95 duration-200">
                <CardHeader className="flex flex-row items-center justify-between py-3 border-b">
                  <div className="space-y-0.5">
                    <CardTitle className="text-lg">Apply for {applicationModal.job?.title}</CardTitle>
                    <CardDescription>{applicationModal.job?.company}</CardDescription>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={handleCloseModal}>
                    <X className="h-4 w-4" />
                  </Button>
                </CardHeader>
                <form onSubmit={handleSubmitApplication}>
                  <CardContent className="space-y-4 py-4 max-h-[70vh] overflow-y-auto custom-scrollbar">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold flex items-center gap-1 text-foreground/80">
                          Full Name <span className="text-destructive">*</span>
                        </label>
                        <Input
                          required
                          value={formData.fullName}
                          onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                          className="h-9 text-sm border-primary/20 bg-background focus-visible:ring-primary/30"
                          placeholder="John Doe"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold flex items-center gap-1 text-foreground/80">
                          Email Address <span className="text-destructive">*</span>
                        </label>
                        <Input
                          required
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="h-9 text-sm border-primary/20 bg-background focus-visible:ring-primary/30"
                          placeholder="john@example.com"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold flex items-center gap-1 text-foreground/80">
                          Mobile Number <span className="text-destructive">*</span>
                        </label>
                        <Input
                          required
                          type="tel"
                          placeholder="+91 XXXXX XXXXX"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          className="h-9 text-sm border-primary/20 bg-background focus-visible:ring-primary/30"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold flex items-center gap-1 text-foreground/80">
                          LinkedIn Profile <span className="text-destructive">*</span>
                        </label>
                        <Input
                          required
                          type="url"
                          placeholder="https://linkedin.com/in/username"
                          value={formData.linkedinProfile}
                          onChange={(e) => setFormData({ ...formData, linkedinProfile: e.target.value })}
                          className="h-9 text-sm border-primary/20 bg-background focus-visible:ring-primary/30"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="text-xs font-medium">Total Experience (Years)</label>
                        <Input
                          type="number"
                          placeholder="0 for Freshers"
                          value={formData.totalExperience}
                          onChange={(e) => setFormData({ ...formData, totalExperience: e.target.value })}
                          className="h-9 text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-medium">Expected CTC (LPA)</label>
                        <Input
                          placeholder="e.g. 12"
                          value={formData.expectedCTC}
                          onChange={(e) => setFormData({ ...formData, expectedCTC: e.target.value })}
                          className="h-9 text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-medium">Notice Period (Days)</label>
                        <Input
                          placeholder="e.g. 15"
                          value={formData.noticePeriod}
                          onChange={(e) => setFormData({ ...formData, noticePeriod: e.target.value })}
                          className="h-9 text-sm"
                        />
                      </div>
                    </div>

                    <div className="pt-2 border-t border-primary/10">
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-xs font-semibold flex items-center gap-1">
                          Submission Documents <span className="text-red-500">*</span>
                        </label>
                        <span className="text-[10px] text-muted-foreground italic">(At least one is mandatory)</span>
                      </div>

                      <div className="space-y-3">
                        <div className="space-y-1">
                          <label className="text-[11px] font-medium text-muted-foreground italic">Option 1: Resume / CV</label>
                          <Input
                            type="file"
                            className="h-9 text-xs cursor-pointer file:text-foreground bg-muted/30"
                            accept=".pdf,.doc,.docx"
                            onChange={(e) => setFormData({ ...formData, resume: e.target.files[0] })}
                          />
                          <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                            <ShieldCheck className="h-3 w-3" />
                            PDF, DOC, DOCX (Max 5MB)
                          </p>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[11px] font-medium text-muted-foreground italic">Option 2: Cover Letter</label>
                          <textarea
                            className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            placeholder="If not uploading a resume, please share why you're a great fit..."
                            value={formData.coverLetter}
                            onChange={(e) => setFormData({ ...formData, coverLetter: e.target.value })}
                          />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                  <div className="flex justify-end gap-2 p-3 border-t bg-muted/10">
                    <Button type="button" variant="outline" size="sm" onClick={handleCloseModal}>Cancel</Button>
                    <Button type="submit" size="sm" disabled={loading}>
                      {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                      Submit Application
                    </Button>
                  </div>
                </form>
              </Card>
            </div>
          )}
        </div>
        {/* Razorpay Payment Dialog */}
        <LearnPaymentDialog
          open={paymentDialogOpen}
          onClose={() => setPaymentDialogOpen(false)}
          item={selectedItem}
          itemType={selectedItemType}
          onPaymentSuccess={handlePaymentSuccess}
        />
      </div>
    </ErrorBoundary>
  );
};

export default Home;
