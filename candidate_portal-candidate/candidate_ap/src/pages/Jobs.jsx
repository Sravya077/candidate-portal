import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Filter, MapPin, Briefcase, Search, Clock, Users, Building2, Star, Bookmark, BookmarkCheck, X, SlidersHorizontal } from "lucide-react";

const Jobs = () => {
  const [activeTab, setActiveTab] = useState("all");
  const [savedJobs, setSavedJobs] = useState(new Set());
  const [sortValue, setSortValue] = useState("relevant");
  const [selectedFilters, setSelectedFilters] = useState({
    jobType: [],
    experience: [],
    location: [],
    workMode: []
  });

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
      salary: "₹15-25 LPA",
      type: "Full-time",
      workMode: "Remote",
      tags: ["React", "TypeScript", "Node.js"],
      posted: "2 hours ago",
      applicants: 45,
      featured: true,
      internal: false,
      rating: 4.5,
      description: "We are looking for an experienced Frontend Developer...",
      skills: ["React", "TypeScript", "Node.js", "CSS"],
      education: "Bachelor's degree in Computer Science",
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
      salary: "₹12-18 LPA",
      type: "Full-time",
      workMode: "Hybrid",
      tags: ["Figma", "UI/UX", "Design System"],
      posted: "5 hours ago",
      applicants: 32,
      featured: false,
      internal: true,
      rating: 4.3,
      description: "Join our design team to create amazing products...",
      skills: ["Figma", "UI/UX", "Design System", "Prototyping"],
      education: "Bachelor's degree in Design or related field",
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
      salary: "₹18-28 LPA",
      type: "Full-time",
      workMode: "Onsite",
      tags: ["Digital Marketing", "SEO", "Analytics"],
      posted: "1 day ago",
      applicants: 87,
      featured: true,
      internal: false,
      rating: 4.7,
      description: "Lead marketing initiatives and campaigns",
      skills: ["Digital Marketing", "SEO", "Analytics", "Content Strategy"],
      education: "Bachelor's degree in Marketing or related field",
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
      salary: "₹20-30 LPA",
      type: "Full-time",
      workMode: "Remote",
      tags: ["Node.js", "AWS", "MongoDB"],
      posted: "3 hours ago",
      applicants: 23,
      featured: false,
      internal: true,
      rating: 4.6,
      description: "Develop and maintain full stack applications",
      skills: ["Node.js", "AWS", "MongoDB", "React", "Express"],
      education: "Bachelor's degree in Computer Science",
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
      salary: "₹22-32 LPA",
      type: "Full-time",
      workMode: "Hybrid",
      tags: ["Python", "ML", "TensorFlow"],
      posted: "6 hours ago",
      applicants: 56,
      featured: true,
      internal: false,
      rating: 4.8,
      description: "Build and deploy machine learning models",
      skills: ["Python", "ML", "TensorFlow", "Data Analysis", "Statistics"],
      education: "Master's degree in Data Science or related field",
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
      salary: "₹14-22 LPA",
      type: "Full-time",
      workMode: "Remote",
      tags: ["Docker", "Kubernetes", "CI/CD"],
      posted: "4 hours ago",
      applicants: 34,
      featured: false,
      internal: true,
      rating: 4.4,
      description: "Manage infrastructure and deployment pipelines",
      skills: ["Docker", "Kubernetes", "CI/CD", "AWS", "Linux"],
      education: "Bachelor's degree in Computer Science or related field",
      benefits: ["Health Insurance", "WFH", "Certification Support"]
    }
  ];

  const filterOptions = {
    jobType: ["Full-time", "Part-time", "Contract", "Internship"],
    experience: ["0-2 years", "2-4 years", "4-6 years", "6+ years"],
    location: ["Bangalore", "Mumbai", "Delhi", "Pune", "Hyderabad", "Chennai", "Remote"],
    workMode: ["Remote", "Office", "Hybrid", "Onsite"]
  };

  const handleFilterChange = (category, value) => {
    setSelectedFilters(prev => {
      const currentValues = prev[category];
      const newValues = currentValues.includes(value)
        ? currentValues.filter(v => v !== value)
        : [...currentValues, value];
      return { ...prev, [category]: newValues };
    });
  };

  const clearAllFilters = () => {
    setSelectedFilters({
      jobType: [],
      experience: [],
      location: [],
      workMode: []
    });
  };

  const activeFilterCount = Object.values(selectedFilters).flat().length;

  const filteredJobs = activeTab === "all"
    ? jobs
    : activeTab === "internal"
    ? jobs.filter(job => job.internal)
    : jobs.filter(job => !job.internal);

  const toggleSaveJob = (jobId) => {
    setSavedJobs(prev => {
      const newSet = new Set(prev);
      if (newSet.has(jobId)) {
        newSet.delete(jobId);
      } else {
        newSet.add(jobId);
      }
      return newSet;
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="w-full md:px-6 lg:px-8 xl:px-12 px-4 py-4 md:py-5">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="text-lg md:text-xl font-semibold">Find Your Dream Job</h1>
            <p className="text-xs text-muted-foreground">{filteredJobs.length} opportunities</p>
          </div>
        </div>

        {/* Search & Filters - Consistent minimalistic design */}
        <div className="flex gap-2 mb-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search jobs, companies..."
              className="pl-10 h-10 text-sm bg-muted/50 border-0"
            />
          </div>
          
          <Popover>
            <PopoverTrigger asChild>
              <button 
                className={`h-10 w-10 rounded-md flex items-center justify-center transition-colors ${
                  activeFilterCount > 0 
                    ? "bg-primary text-primary-foreground" 
                    : "bg-muted/50 hover:bg-muted"
                }`}
              >
                <Filter className="h-4 w-4" />
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-80" align="end">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-sm">Filters</h4>
                  {activeFilterCount > 0 && (
                    <Button variant="ghost" size="sm" onClick={clearAllFilters} className="h-7 text-xs">
                      Clear all
                    </Button>
                  )}
                </div>

                <Separator />

                {/* Job Type */}
                <div className="space-y-2">
                  <Label className="text-xs font-semibold">Job Type</Label>
                  <div className="space-y-1.5">
                    {filterOptions.jobType.map((type) => (
                      <div key={type} className="flex items-center space-x-2">
                        <Checkbox 
                          id={`type-${type}`}
                          checked={selectedFilters.jobType.includes(type)}
                          onCheckedChange={() => handleFilterChange('jobType', type)}
                        />
                        <label htmlFor={`type-${type}`} className="text-xs cursor-pointer leading-none">
                          {type}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* Work Mode */}
                <div className="space-y-2">
                  <Label className="text-xs font-semibold">Work Mode</Label>
                  <div className="space-y-1.5">
                    {filterOptions.workMode.map((mode) => (
                      <div key={mode} className="flex items-center space-x-2">
                        <Checkbox 
                          id={`mode-${mode}`}
                          checked={selectedFilters.workMode.includes(mode)}
                          onCheckedChange={() => handleFilterChange('workMode', mode)}
                        />
                        <label htmlFor={`mode-${mode}`} className="text-xs cursor-pointer leading-none">
                          {mode}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* Experience */}
                <div className="space-y-2">
                  <Label className="text-xs font-semibold">Experience</Label>
                  <div className="space-y-1.5">
                    {filterOptions.experience.map((exp) => (
                      <div key={exp} className="flex items-center space-x-2">
                        <Checkbox 
                          id={`exp-${exp}`}
                          checked={selectedFilters.experience.includes(exp)}
                          onCheckedChange={() => handleFilterChange('experience', exp)}
                        />
                        <label htmlFor={`exp-${exp}`} className="text-xs cursor-pointer leading-none">
                          {exp}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* Location */}
                <div className="space-y-2">
                  <Label className="text-xs font-semibold">Location</Label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {filterOptions.location.map((loc) => (
                      <div key={loc} className="flex items-center space-x-2">
                        <Checkbox 
                          id={`loc-${loc}`}
                          checked={selectedFilters.location.includes(loc)}
                          onCheckedChange={() => handleFilterChange('location', loc)}
                        />
                        <label htmlFor={`loc-${loc}`} className="text-xs cursor-pointer leading-none">
                          {loc}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <button 
            className={`h-10 w-10 rounded-md flex items-center justify-center transition-colors ${
              sortValue !== "relevant" 
                ? "bg-primary text-primary-foreground" 
                : "bg-muted/50 hover:bg-muted"
            }`}
            onClick={() => {
              const sortOptions = ["relevant", "newest", "salary-high", "salary-low", "applicants"];
              const currentIndex = sortOptions.indexOf(sortValue);
              const nextIndex = (currentIndex + 1) % sortOptions.length;
              setSortValue(sortOptions[nextIndex]);
            }}
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs - Full width */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-3">
          <TabsList className="h-10 bg-muted/50 w-full grid grid-cols-3">
            <TabsTrigger value="all" className="text-sm">All ({jobs.length})</TabsTrigger>
            <TabsTrigger value="internal" className="text-sm">Internal ({jobs.filter(j => j.internal).length})</TabsTrigger>
            <TabsTrigger value="external" className="text-sm">External ({jobs.filter(j => !j.internal).length})</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Active Filters */}
        {activeFilterCount > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {Object.entries(selectedFilters).map(([category, values]) =>
              values.map((value) => (
                <Badge key={`${category}-${value}`} variant="secondary" className="text-xs h-6 px-2">
                  {value}
                  <button
                    onClick={() => handleFilterChange(category, value)}
                    className="ml-1.5 hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))
            )}
          </div>
        )}

        {/* Jobs List */}
        <div className="space-y-2">
          {filteredJobs.map((job) => (
            <Card 
              key={job.id} 
              className={`group hover:shadow-md hover:border-primary/20 transition-all cursor-pointer ${
                job.featured ? 'border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-transparent' : 'border'
              }`}
            >
              <CardContent className="p-3">
                <div className="flex items-start gap-2.5">
                  {/* Company Logo */}
                  <Avatar className="h-11 w-11 shrink-0 border">
                    <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
                      {job.logo}
                    </AvatarFallback>
                  </Avatar>

                  {/* Job Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-sm line-clamp-1 mb-0.5 group-hover:text-primary transition-colors">
                          {job.title}
                        </h3>
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-xs text-muted-foreground">{job.company}</p>
                          {job.jobId && (
                            <span className="text-xs text-muted-foreground">• {job.jobId}</span>
                          )}
                          <div className="flex items-center gap-0.5">
                            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                            <span className="text-xs font-medium">{job.rating}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        {job.featured && (
                          <Badge variant="default" className="text-xs h-5 px-1.5">Featured</Badge>
                        )}
                        {job.internal && (
                          <Badge variant="secondary" className="text-xs h-5 px-1.5 bg-blue-500/10 text-blue-600 border-blue-500/20">Internal</Badge>
                        )}
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleSaveJob(job.id);
                          }}
                          className={`h-6 w-6 p-0 ${savedJobs.has(job.id) ? "text-primary" : ""}`}
                        >
                          {savedJobs.has(job.id) ? (
                            <BookmarkCheck className="h-3.5 w-3.5" />
                          ) : (
                            <Bookmark className="h-3.5 w-3.5" />
                          )}
                        </Button>
                      </div>
                    </div>

                    {/* Job Meta */}
                    <div className="flex flex-wrap gap-x-2.5 gap-y-0.5 text-xs text-muted-foreground mb-1.5">
                      <span className="flex items-center gap-0.5">
                        <MapPin className="h-3 w-3" />
                        {job.location}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-0.5">
                        <Briefcase className="h-3 w-3" />
                        {job.experience}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-0.5">
                        <Building2 className="h-3 w-3" />
                        {job.workMode}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-0.5">
                        <Clock className="h-3 w-3" />
                        {job.posted}
                      </span>
                    </div>

                    {/* Salary & Tags */}
                    <div className="flex items-center justify-between gap-2 flex-wrap mb-1.5">
                      <span className="font-semibold text-sm">{job.ctcRange ? `₹${job.ctcRange}` : job.salary}</span>
                      <div className="flex flex-wrap gap-1">
                        {job.tags?.slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs h-5 px-1.5">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-1.5 border-t">
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {job.applicants} applicants
                      </span>
                      <Button size="sm" className="h-7 text-xs px-3">
                        Apply
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Jobs;
