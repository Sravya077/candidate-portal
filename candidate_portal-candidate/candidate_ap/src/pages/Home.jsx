import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Search, Briefcase, GraduationCap, Calendar, PlayCircle, MapPin, ShieldCheck, Star, Users, Clock, TrendingUp, Award, Target, BookOpen, Zap, Building2, ArrowUpRight, ShieldAlert, CheckCircle2, BarChart3, PieChart as PieChartIcon, Activity } from "lucide-react";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, RadialBarChart, RadialBar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Home = () => {
  const { auth, verify } = useAuth();
  const navigate = useNavigate();

  // Analytics Data
  const applicationStatusData = [
    { name: 'In Review', value: 3, color: '#3b82f6' },
    { name: 'Shortlisted', value: 2, color: '#10b981' },
    { name: 'Selected', value: 1, color: '#8b5cf6' },
    { name: 'Rejected', value: 2, color: '#ef4444' }
  ];

  const applicationTrendsData = [
    { month: 'Jul', applications: 2 },
    { month: 'Aug', applications: 4 },
    { month: 'Sep', applications: 3 },
    { month: 'Oct', applications: 5 },
    { month: 'Nov', applications: 6 },
    { month: 'Dec', applications: 8 }
  ];

  const skillsMatchData = [
    { skill: 'React.js', match: 85 },
    { skill: 'TypeScript', match: 70 },
    { skill: 'System Design', match: 60 },
    { skill: 'Python', match: 75 },
    { skill: 'Cloud Computing', match: 55 }
  ];

  const learningProgressData = [
    { course: 'React Masterclass', progress: 75, color: '#3b82f6' },
    { course: 'System Design', progress: 45, color: '#10b981' },
    { course: 'AI/ML Bootcamp', progress: 20, color: '#8b5cf6' }
  ];

  const interviewSuccessData = [
    { name: 'Success', value: 60, fill: '#10b981' }
  ];

  const featuredCourses = [
    {
      id: 1,
      title: "Advanced React & Next.js Masterclass",
      instructor: "Sarah Johnson",
      rating: 4.9,
      enrollments: 12500,
      duration: 8,
      level: "Advanced",
      category: "Programming",
      language: "English",
      price: 999,
      type: "Course"
    },
    {
      id: 2,
      title: "System Design for Tech Interviews",
      instructor: "Michael Chen",
      rating: 4.8,
      enrollments: 8200,
      duration: 6,
      level: "Intermediate",
      category: "Programming",
      language: "English",
      price: 799,
      type: "Course"
    },
    {
      id: 3,
      title: "AI & Machine Learning Bootcamp",
      host: "Dr. Priya Sharma",
      rating: 4.9,
      registrations: 15400,
      capacity: 20000,
      duration: 90,
      scheduledDate: "2024-12-20 15:00",
      status: "upcoming",
      price: 0,
      type: "Webinar"
    }
  ];

  const jobUpdates = [
    {
      id: 1,
      jobId: "JOB-001",
      title: "Senior Frontend Developer",
      company: "Tech Corp",
      logo: "TC",
      location: "Remote",
      workMode: "Remote",
      ctcRange: "15 - 25 LPA",
      salary: "₹15-25 LPA",
      type: "Full-time",
      rating: 4.5
    },
    {
      id: 2,
      jobId: "JOB-002",
      title: "Product Designer",
      company: "Design Studio",
      logo: "DS",
      location: "Bangalore",
      workMode: "Hybrid",
      ctcRange: "12 - 18 LPA",
      salary: "₹12-18 LPA",
      type: "Full-time",
      rating: 4.3
    },
    {
      id: 3,
      jobId: "JOB-003",
      title: "Marketing Manager",
      company: "StartupXYZ",
      logo: "SX",
      location: "Mumbai",
      workMode: "Onsite",
      ctcRange: "10 - 15 LPA",
      salary: "₹10-15 LPA",
      type: "Full-time",
      rating: 4.7
    }
  ];

  const topCompanies = [
    { name: "Google", logo: "GO" },
    { name: "Microsoft", logo: "MS" },
    { name: "Amazon", logo: "AZ" },
    { name: "Meta", logo: "ME" },
    { name: "Apple", logo: "AP" },
    { name: "Netflix", logo: "NF" }
  ];

  const userStats = [
    { label: "Profile Views", value: "142", icon: Users, color: "text-blue-500" },
    { label: "Applications", value: "8", icon: Briefcase, color: "text-green-500" },
    { label: "Courses Enrolled", value: "3", icon: GraduationCap, color: "text-purple-500" },
    { label: "Tests Completed", value: "5", icon: Award, color: "text-orange-500" }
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
    <div className="min-h-screen bg-background">
      {/* Desktop: Full width with minimal padding, Mobile: Centered with padding */}
      <div className="w-full md:px-6 lg:px-8 xl:px-12 px-4 py-3 md:py-4">
        {/* Header - Compact */}
        <div className="mb-3 md:mb-4">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h1 className="text-xl md:text-2xl lg:text-3xl font-semibold text-foreground">
                Good morning, {auth.user?.fullName || "there"}
              </h1>
              <p className="text-muted-foreground text-xs md:text-sm mt-0.5">Discover opportunities that match your profile</p>
            </div>
          </div>

          {/* Search - Full width on desktop */}
          <div className="relative max-w-2xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
            <Input
              placeholder="Search jobs, courses, or events..."
              className="pl-10 h-11 bg-muted/50 border-0 focus-visible:ring-1 focus-visible:ring-primary/20 text-sm"
            />
          </div>
        </div>

        {/* Verify Banner - Compact */}
        {verify.status !== "verified" && (
          <div className="bg-primary/5 border border-primary/20 rounded-lg p-2.5 md:p-3 mb-3 md:mb-4 flex items-center gap-3">
            <div className="p-2 rounded-full bg-primary/10 shrink-0">
              <ShieldCheck className="h-4 w-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-sm mb-0.5">
                {verify.status === "not_started" ? "Complete Verification" : "Verification Pending"}
              </h3>
              <p className="text-xs text-muted-foreground">
                {verify.status === "not_started" ? "Unlock premium features" : "Under review"}
              </p>
            </div>
            {verify.status === "not_started" && (
              <Button onClick={() => navigate("/verify")} size="sm" className="shrink-0 h-8 text-xs font-medium">
                Verify Now
              </Button>
            )}
          </div>
        )}

        {/* Main Content Grid - Desktop optimized */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 md:gap-4">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-8 space-y-3 md:space-y-4">
            {/* Analytics Row - Application Trends & Skills Match */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Application Trends Chart */}
              <Card className="border">
                <CardHeader className="p-3 pb-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-sm font-semibold flex items-center gap-2">
                        <Activity className="h-4 w-4 text-primary" />
                        Application Trends
                      </CardTitle>
                      <CardDescription className="text-xs mt-0.5">Last 6 months</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-3 pt-0">
                  <ResponsiveContainer width="100%" height={180}>
                    <LineChart data={applicationTrendsData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="#9ca3af" />
                      <YAxis tick={{ fontSize: 11 }} stroke="#9ca3af" />
                      <Tooltip
                        contentStyle={{ fontSize: '12px', borderRadius: '8px', border: '1px solid #e5e7eb' }}
                      />
                      <Line type="monotone" dataKey="applications" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6', r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Application Status Distribution */}
              <Card className="border">
                <CardHeader className="p-3 pb-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-sm font-semibold flex items-center gap-2">
                        <PieChartIcon className="h-4 w-4 text-primary" />
                        Application Status
                      </CardTitle>
                      <CardDescription className="text-xs mt-0.5">Current breakdown</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-3 pt-0">
                  <ResponsiveContainer width="100%" height={180}>
                    <PieChart>
                      <Pie
                        data={applicationStatusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={70}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {applicationStatusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px', border: '1px solid #e5e7eb' }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="grid grid-cols-2 gap-1.5 mt-2">
                    {applicationStatusData.map((item, index) => (
                      <div key={index} className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }}></div>
                        <span className="text-xs text-muted-foreground">{item.name}: {item.value}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Skills Match Analysis */}
            <Card className="border">
              <CardHeader className="p-3 pb-2">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-sm font-semibold flex items-center gap-2">
                      <BarChart3 className="h-4 w-4 text-primary" />
                      Skills Match Analysis
                    </CardTitle>
                    <CardDescription className="text-xs mt-0.5">Your skills vs market demand</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-3 pt-0">
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={skillsMatchData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} stroke="#9ca3af" />
                    <YAxis dataKey="skill" type="category" width={100} tick={{ fontSize: 11 }} stroke="#9ca3af" />
                    <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px', border: '1px solid #e5e7eb' }} />
                    <Bar dataKey="match" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Featured Learning */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base md:text-lg font-semibold flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-primary" />
                    Featured Learning
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">Premium courses & webinars</p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => navigate("/learn")} className="text-primary text-xs h-8">
                  See all
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                {featuredCourses.map((course) => (
                  <Card key={course.id} className="border hover:shadow-md transition-all cursor-pointer group overflow-hidden">
                    <div className="h-28 bg-gradient-to-br from-primary/20 via-primary/10 to-primary/5 flex items-center justify-center">
                      <GraduationCap className="h-10 w-10 text-primary/40 group-hover:scale-110 transition-transform" />
                    </div>
                    <CardContent className="p-2.5 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <Badge variant={course.type === "Webinar" ? "default" : "secondary"} className="text-xs shrink-0">
                          {course.type}
                        </Badge>
                        <div className="flex items-center gap-1">
                          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                          <span className="text-xs font-medium">{course.rating}</span>
                        </div>
                      </div>

                      <h3 className="font-semibold text-sm line-clamp-2 leading-snug">{course.title}</h3>

                      <p className="text-xs text-muted-foreground">{course.instructor || course.host}</p>

                      <div className="flex items-center gap-2 text-xs text-muted-foreground pt-0.5 flex-wrap">
                        <span className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          {course.type === "Course"
                            ? `${(course.enrollments / 1000).toFixed(1)}k enrolled`
                            : course.type === "Webinar"
                              ? `${course.registrations}/${course.capacity} registered`
                              : ""}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {course.type === "Course"
                            ? `${course.duration} hours`
                            : course.type === "Webinar"
                              ? `${course.duration} min`
                              : ""}
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-1.5">
                        <span className="font-semibold text-sm">
                          {course.price === 0 ? "Free" : `₹${course.price}`}
                        </span>
                        <Button size="sm" className="h-7 text-xs">
                          {course.type === "Webinar" ? "Register" : "Enroll"}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Fake Offer Detection Highlight */}
            <div
              onClick={() => navigate("/fake-offer-detection")}
              className="bg-gradient-to-br from-red-500/5 via-orange-500/5 to-yellow-500/5 border-2 border-red-500/20 rounded-lg p-3 md:p-4 cursor-pointer hover:shadow-lg hover:border-red-500/30 transition-all group relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-full blur-3xl"></div>
              <div className="relative flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-red-500/10 shrink-0 group-hover:scale-110 transition-transform">
                  <ShieldAlert className="h-5 w-5 md:h-6 md:w-6 text-red-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-sm md:text-base">Fake Offer Letter Detection</h3>
                    <Badge variant="destructive" className="text-xs">NEW</Badge>
                  </div>
                  <p className="text-xs md:text-sm text-muted-foreground mb-2">
                    Protect yourself from job scams. Upload and verify the authenticity of your offer letter with AI-powered analysis.
                  </p>
                  <div className="flex flex-wrap gap-2 text-xs">
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <CheckCircle2 className="h-3 w-3 text-green-600" />
                      Document Analysis
                    </span>
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <CheckCircle2 className="h-3 w-3 text-green-600" />
                      Company Verification
                    </span>
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <CheckCircle2 className="h-3 w-3 text-green-600" />
                      Instant Results
                    </span>
                  </div>
                </div>
                <ArrowUpRight className="h-5 w-5 text-red-600 shrink-0 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
              </div>
            </div>

            {/* Job Updates */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base md:text-lg font-semibold">Latest Jobs</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">Fresh opportunities</p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => navigate("/jobs")} className="text-primary text-xs h-8">
                  View all
                </Button>
              </div>

              <div className="space-y-2">
                {jobUpdates.map((job) => (
                  <div
                    key={job.id}
                    className="border rounded-lg p-2.5 hover:shadow-sm hover:border-primary/20 transition-all cursor-pointer"
                  >
                    <div className="flex items-start gap-2.5">
                      <Avatar className="h-10 w-10 shrink-0 border">
                        <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                          {job.logo}
                        </AvatarFallback>
                      </Avatar>

                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-sm line-clamp-1 mb-0.5">{job.title}</h3>
                        <p className="text-xs text-muted-foreground mb-1.5">{job.company}</p>
                        <div className="flex flex-wrap gap-1.5 text-xs">
                          <span className="text-muted-foreground flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {job.location}
                          </span>
                          <span className="text-muted-foreground">•</span>
                          <span className="text-muted-foreground">{job.workMode}</span>
                          <span className="text-muted-foreground">•</span>
                          <span className="text-muted-foreground">{job.type}</span>
                          <span className="text-muted-foreground">•</span>
                          <span className="font-medium text-foreground">
                            {job.ctcRange ? `₹${job.ctcRange}` : job.salary}
                          </span>
                        </div>
                      </div>

                      <Button
                        size="sm"
                        disabled={verify.status === "not_started"}
                        className="shrink-0 h-8 text-xs"
                      >
                        Apply
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Sidebar Content */}
          <div className="lg:col-span-4 space-y-3 md:space-y-4">
            {/* Quick Actions */}
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
              <div
                onClick={() => navigate("/redirect/exam?type=qwikhire")}
                className="bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20 rounded-lg p-2.5 cursor-pointer hover:shadow-md transition-all group"
              >
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-background shrink-0">
                    <PlayCircle className="h-4 w-4 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-medium text-xs md:text-sm">QwikHire Test</h3>
                    <p className="text-xs text-muted-foreground">15 min assessment</p>
                  </div>
                </div>
              </div>
              <div
                onClick={() => navigate("/redirect/exam?type=voice")}
                className="bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20 rounded-lg p-2.5 cursor-pointer hover:shadow-md transition-all group"
              >
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-background shrink-0">
                    <PlayCircle className="h-4 w-4 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-medium text-xs md:text-sm">Voice Screening</h3>
                    <p className="text-xs text-muted-foreground">10 min test</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Your Progress - Compact 2-column grid */}
            <div className="space-y-2">
              <div>
                <h2 className="text-base md:text-lg font-semibold flex items-center gap-2">
                  <Target className="h-4 w-4 text-primary" />
                  Your Progress
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">Track your journey</p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {userStats.map((stat) => (
                  <div
                    key={stat.label}
                    className="border rounded-lg p-2.5 hover:shadow-sm transition-all bg-gradient-to-br from-background to-muted/20"
                  >
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <div className={`p-1 rounded-md bg-muted ${stat.color}`}>
                        <stat.icon className="h-3 w-3" />
                      </div>
                    </div>
                    <p className="text-xl font-bold">{stat.value}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Learning Progress */}
            <Card className="border">
              <CardHeader className="p-3 pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-primary" />
                  Learning Progress
                </CardTitle>
                <CardDescription className="text-xs mt-0.5">Course completion</CardDescription>
              </CardHeader>
              <CardContent className="p-3 pt-0 space-y-2.5">
                {learningProgressData.map((item, index) => (
                  <div key={index}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium">{item.course}</span>
                      <span className="text-xs text-muted-foreground">{item.progress}%</span>
                    </div>
                    <Progress value={item.progress} className="h-1.5" style={{ '--progress-color': item.color } as any} />
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Interview Success Rate */}
            <Card className="border">
              <CardHeader className="p-3 pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Award className="h-4 w-4 text-primary" />
                  Interview Success
                </CardTitle>
                <CardDescription className="text-xs mt-0.5">Conversion rate</CardDescription>
              </CardHeader>
              <CardContent className="p-3 pt-0">
                <div className="flex items-center justify-center">
                  <ResponsiveContainer width="100%" height={120}>
                    <RadialBarChart
                      cx="50%"
                      cy="50%"
                      innerRadius="60%"
                      outerRadius="90%"
                      data={interviewSuccessData}
                      startAngle={90}
                      endAngle={-270}
                    >
                      <RadialBar
                        background
                        dataKey="value"
                        cornerRadius={10}
                      />
                      <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="fill-foreground">
                        <tspan x="50%" dy="-0.5em" fontSize="24" fontWeight="bold">60%</tspan>
                        <tspan x="50%" dy="1.5em" fontSize="12" className="fill-muted-foreground">Success Rate</tspan>
                      </text>
                    </RadialBarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Top Companies */}
            <div className="space-y-2">
              <div>
                <h2 className="text-base md:text-lg font-semibold flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-primary" />
                  Top Companies Hiring
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">Join industry leaders</p>
              </div>

              <div className="grid grid-cols-3 lg:grid-cols-2 gap-2">
                {topCompanies.map((company) => (
                  <div
                    key={company.name}
                    className="aspect-square border rounded-lg flex items-center justify-center hover:shadow-md hover:border-primary/30 transition-all cursor-pointer bg-muted/30"
                  >
                    <div className="text-center p-1.5">
                      <div className="h-10 w-10 mx-auto rounded-lg border-2 bg-gradient-to-br from-primary/20 via-primary/10 to-primary/5 flex items-center justify-center mb-1">
                        <span className="text-xs font-bold text-primary">
                          {company.logo}
                        </span>
                      </div>
                      <p className="text-xs font-medium line-clamp-1">{company.name}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Sections - Full Width */}
        <div className="mt-3 md:mt-4 space-y-3 md:space-y-4">
          {/* Career Insights */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base md:text-lg font-semibold flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-primary" />
                  Career Insights
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">Expert advice & tips</p>
              </div>
              <Button variant="ghost" size="sm" className="text-primary text-xs h-8">
                See all
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {careerInsights.map((insight, index) => (
                <div
                  key={index}
                  className="border rounded-lg p-2.5 hover:shadow-sm hover:border-primary/20 transition-all cursor-pointer group"
                >
                  <Badge variant="secondary" className="text-xs mb-1.5">{insight.category}</Badge>
                  <h3 className="font-medium text-sm line-clamp-2 mb-1.5 group-hover:text-primary transition-colors">
                    {insight.title}
                  </h3>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {insight.readTime}
                    </span>
                    <ArrowUpRight className="h-3 w-3 group-hover:text-primary transition-colors" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Trending Skills */}
          <div className="space-y-2">
            <div>
              <h2 className="text-base md:text-lg font-semibold flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary" />
                Trending Skills
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">In-demand expertise</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
              {trendingSkills.map((skill, index) => (
                <div
                  key={index}
                  className="border rounded-lg p-2.5 hover:shadow-sm hover:border-primary/20 transition-all cursor-pointer bg-gradient-to-br from-background to-primary/5"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-sm">{skill.name}</p>
                    <Badge variant="default" className="text-xs bg-green-500/10 text-green-600 border-green-500/20">
                      {skill.growth}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
