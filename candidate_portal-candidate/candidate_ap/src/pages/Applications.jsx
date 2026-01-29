import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ArrowLeft, Search, Briefcase, Filter, SlidersHorizontal, MapPin, Clock, TrendingUp } from "lucide-react";

const Applications = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterValue, setFilterValue] = useState("all");
  const [sortValue, setSortValue] = useState("recent");

  const applications = [
    { 
      id: "APP-AL-001", 
      jobId: "JOB-001",
      company: "Tech Corp", 
      logo: "TC", 
      jobTitle: "Senior Frontend Developer", 
      appliedOn: "2024-12-15", 
      status: "In Review", 
      stage: "Screening",
      score: 87, 
      location: "Bangalore",
      workMode: "Remote",
      ctcRange: "15 - 24 LPA",
      verificationStatus: "Not Submitted",
      verificationPaymentStatus: "Pending",
      recruiter: "Priya Sharma",
      nextInterviewOn: null,
      notes: null
    },
    { 
      id: "APP-AL-002", 
      jobId: "JOB-002",
      company: "StartupXYZ", 
      logo: "SX", 
      jobTitle: "Product Designer", 
      appliedOn: "2024-12-12", 
      status: "Shortlisted", 
      stage: "Technical Round",
      score: 92, 
      location: "Mumbai",
      workMode: "Hybrid",
      ctcRange: "12 - 18 LPA",
      verificationStatus: "Under Review",
      verificationPaymentStatus: "Paid",
      recruiter: "Raj Kumar",
      nextInterviewOn: "2024-12-20",
      notes: "Interview panel shortlisted for technical round."
    },
    { 
      id: "APP-AL-003", 
      jobId: "JOB-003",
      company: "Design Studio", 
      logo: "DS", 
      jobTitle: "UX Researcher", 
      appliedOn: "2024-12-08", 
      status: "Rejected", 
      stage: "Screening",
      score: 78, 
      location: "Delhi",
      workMode: "Onsite",
      ctcRange: "10 - 15 LPA",
      verificationStatus: "Not Submitted",
      verificationPaymentStatus: "Pending",
      recruiter: null,
      nextInterviewOn: null,
      notes: null
    },
    { 
      id: "APP-AL-004", 
      jobId: "JOB-004",
      company: "CloudTech", 
      logo: "CT", 
      jobTitle: "Full Stack Developer", 
      appliedOn: "2024-12-08", 
      status: "Shortlisted", 
      stage: "HR Round",
      score: 85, 
      location: "Pune",
      workMode: "Remote",
      ctcRange: "18 - 28 LPA",
      verificationStatus: "Pending Documents",
      verificationPaymentStatus: "Pending",
      recruiter: "Anita Patel",
      nextInterviewOn: "2024-12-22",
      notes: null
    },
    { 
      id: "APP-AL-005", 
      jobId: "JOB-005",
      company: "AI Labs", 
      logo: "AL", 
      jobTitle: "Data Scientist", 
      appliedOn: "2024-12-01", 
      status: "In Review", 
      stage: "Screening",
      score: 90, 
      location: "Hyderabad",
      workMode: "Hybrid",
      ctcRange: "22 - 32 LPA",
      verificationStatus: "Not Submitted",
      verificationPaymentStatus: "Pending",
      recruiter: null,
      nextInterviewOn: null,
      notes: null
    }
  ];

  const getStatusBadge = (status) => {
    const config = {
      "In Review": { label: "In Review", class: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20" },
      "Shortlisted": { label: "Shortlisted", class: "bg-green-500/10 text-green-600 border-green-500/20" },
      "Selected": { label: "Selected", class: "bg-blue-500/10 text-blue-600 border-blue-500/20" },
      "Rejected": { label: "Rejected", class: "bg-red-500/10 text-red-600 border-red-500/20" },
      "On Hold": { label: "On Hold", class: "bg-gray-500/10 text-gray-600 border-gray-500/20" },
      "Hired": { label: "Hired", class: "bg-purple-500/10 text-purple-600 border-purple-500/20" }
    };
    return config[status] || config["In Review"];
  };

  const getScoreColor = (score) => {
    if (score >= 85) return "text-green-600";
    if (score >= 70) return "text-yellow-600";
    return "text-red-600";
  };

  const statusCounts = applications.reduce((acc, app) => {
    acc.total += 1;
    if (app.status === "Shortlisted" || app.status === "Selected") acc.shortlisted += 1;
    if (app.status === "Rejected") acc.rejected += 1;
    if (app.status === "In Review" || app.status === "On Hold") acc.review += 1;
    return acc;
  }, { total: 0, shortlisted: 0, rejected: 0, review: 0 });

  const filteredApps = applications.filter(app => {
    const matchesTab = activeTab === "all" || 
      (activeTab === "pending" && (app.status === "In Review" || app.status === "On Hold")) ||
      (activeTab === "interview" && (app.status === "Shortlisted" || app.status === "Selected")) ||
      (activeTab === "rejected" && app.status === "Rejected");
    const matchesSearch = app.jobTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-background">
      <div className="w-full md:px-6 lg:px-8 xl:px-12 px-4 py-4 md:py-5">
        <div className="grid lg:grid-cols-[2fr,1fr] gap-4 md:gap-5 lg:gap-6 items-start">
          <div className="space-y-3 md:space-y-4">
            {/* Header */}
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" onClick={() => navigate("/me")} className="h-9 w-9 p-0 rounded-full border">
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div>
                <h1 className="text-xl font-semibold leading-tight">My Applications</h1>
                <p className="text-sm text-muted-foreground">{filteredApps.length} applications</p>
              </div>
            </div>

            {/* Search, Filters, Tabs */}
            <Card className="border-none shadow-sm bg-white/90 backdrop-blur supports-[backdrop-filter]:backdrop-blur">
              <CardContent className="p-3 md:p-4 space-y-3 sticky top-3">
                <div className="flex flex-col md:flex-row md:items-center gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search applications..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 h-11 text-sm bg-muted/70 border-0"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      className={`h-11 w-11 rounded-lg border flex items-center justify-center transition-colors ${
                        filterValue !== "all" 
                          ? "bg-primary text-primary-foreground border-primary/30" 
                          : "bg-white hover:bg-muted/50"
                      }`}
                      onClick={() => {
                        const options = ["all", "this-week", "this-month"];
                        const currentIndex = options.indexOf(filterValue);
                        const nextIndex = (currentIndex + 1) % options.length;
                        setFilterValue(options[nextIndex]);
                      }}
                    >
                      <Filter className="h-4 w-4" />
                    </button>
                    <button 
                      className={`h-11 w-11 rounded-lg border flex items-center justify-center transition-colors ${
                        sortValue !== "recent" 
                          ? "bg-primary text-primary-foreground border-primary/30" 
                          : "bg-white hover:bg-muted/50"
                      }`}
                      onClick={() => {
                        const options = ["recent", "score-high", "score-low"];
                        const currentIndex = options.indexOf(sortValue);
                        const nextIndex = (currentIndex + 1) % options.length;
                        setSortValue(options[nextIndex]);
                      }}
                    >
                      <SlidersHorizontal className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="h-11 bg-muted/60 w-full grid grid-cols-4 rounded-lg">
                    <TabsTrigger value="all" className="text-sm">All</TabsTrigger>
                    <TabsTrigger value="pending" className="text-sm">Pending</TabsTrigger>
                    <TabsTrigger value="interview" className="text-sm">Shortlisted</TabsTrigger>
                    <TabsTrigger value="rejected" className="text-sm">Rejected</TabsTrigger>
                  </TabsList>
                </Tabs>
              </CardContent>
            </Card>

            {/* Applications List */}
            <div className="space-y-3 md:space-y-4">
              {filteredApps.map((app) => {
                const statusBadge = getStatusBadge(app.status);
                const scoreColor = getScoreColor(app.score);
                
                return (
                  <Card key={app.id} className="border shadow-sm hover:shadow-md hover:-translate-y-[1px] transition-all duration-150 bg-white/95">
                    <CardContent className="p-4 md:p-5">
                      <div className="flex flex-col gap-3">
                        <div className="flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-4">
                          {/* Company Logo */}
                          <Avatar className="h-14 w-14 shrink-0 border shadow-[0_4px_12px_rgba(0,0,0,0.04)]">
                            <AvatarFallback className="bg-primary/10 text-primary text-sm font-bold">
                              {app.logo}
                            </AvatarFallback>
                          </Avatar>

                          {/* Application Details */}
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-col md:flex-row md:items-start gap-2 md:gap-3">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <h3 className="font-semibold text-base leading-tight line-clamp-1 group-hover:text-primary transition-colors">
                                    {app.jobTitle}
                                  </h3>
                                  <Badge variant="secondary" className="text-[11px] h-5 px-2">ID: {app.id}</Badge>
                                </div>
                                <p className="text-sm text-muted-foreground">{app.company}</p>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <Badge variant="outline" className={`text-xs h-6 px-2 border ${statusBadge.class}`}>
                                  {statusBadge.label}
                                </Badge>
                                {app.stage && (
                                  <Badge variant="outline" className="text-xs h-6 px-2">
                                    {app.stage}
                                  </Badge>
                                )}
                              </div>
                            </div>

                            {/* Meta Info */}
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground mt-2">
                              <span className="flex items-center gap-1">
                                <MapPin className="h-4 w-4" />
                                {app.location}
                              </span>
                              <span className="flex items-center gap-1">
                                <Briefcase className="h-4 w-4" />
                                {app.workMode}
                              </span>
                              {app.ctcRange && (
                                <span className="flex items-center gap-1">
                                  ₹{app.ctcRange}
                                </span>
                              )}
                              <span className="flex items-center gap-1">
                                <Clock className="h-4 w-4" />
                                {new Date(app.appliedOn).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                              </span>
                            </div>

                            {/* Verification & Recruiter Info */}
                            {(app.verificationStatus || app.recruiter || app.nextInterviewOn || app.notes) && (
                              <div className="mt-2 space-y-1.5">
                                {(app.verificationStatus || app.recruiter || app.nextInterviewOn) && (
                                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                                    {app.verificationStatus && (
                                      <span className="inline-flex items-center gap-1">
                                        Verification: {app.verificationStatus}
                                      </span>
                                    )}
                                    {app.verificationPaymentStatus && (
                                      <span>Payment: {app.verificationPaymentStatus}</span>
                                    )}
                                    {app.recruiter && (
                                      <span>Recruiter: {app.recruiter}</span>
                                    )}
                                    {app.nextInterviewOn && (
                                      <span>Next: {new Date(app.nextInterviewOn).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                                    )}
                                  </div>
                                )}
                                {app.notes && (
                                  <div className="text-sm text-muted-foreground bg-muted/60 p-3 rounded-lg border border-muted">
                                    <span className="font-medium text-foreground">Note: </span>
                                    {app.notes}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Score & Actions */}
                        <div className="flex items-center justify-between pt-3 border-t">
                          <div className="flex items-center gap-1.5">
                            <TrendingUp className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">Match</span>
                            <span className={`text-sm font-semibold ${scoreColor}`}>{app.score}%</span>
                          </div>
                          <Button size="sm" variant="ghost" className="h-8 text-sm px-3">
                            View Details
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Side rail */}
          <div className="space-y-3">
            <Card className="border-none shadow-sm bg-white/90 backdrop-blur supports-[backdrop-filter]:backdrop-blur sticky top-4">
              <CardContent className="p-4 space-y-3">
                <div>
                  <p className="text-sm text-muted-foreground">Overview</p>
                  <h2 className="text-lg font-semibold">Pipeline health</h2>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg border bg-muted/40 p-3">
                    <p className="text-xs text-muted-foreground">Total</p>
                    <p className="text-xl font-semibold">{statusCounts.total}</p>
                  </div>
                  <div className="rounded-lg border bg-muted/40 p-3">
                    <p className="text-xs text-muted-foreground">Shortlisted</p>
                    <p className="text-xl font-semibold text-green-600">{statusCounts.shortlisted}</p>
                  </div>
                  <div className="rounded-lg border bg-muted/40 p-3">
                    <p className="text-xs text-muted-foreground">In Review</p>
                    <p className="text-xl font-semibold text-amber-600">{statusCounts.review}</p>
                  </div>
                  <div className="rounded-lg border bg-muted/40 p-3">
                    <p className="text-xs text-muted-foreground">Rejected</p>
                    <p className="text-xl font-semibold text-red-600">{statusCounts.rejected}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>Sorted by</span>
                  <Badge variant="secondary" className="text-xs h-6">
                    {sortValue === "recent" && "Recent first"}
                    {sortValue === "score-high" && "Match: High to Low"}
                    {sortValue === "score-low" && "Match: Low to High"}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Applications;
