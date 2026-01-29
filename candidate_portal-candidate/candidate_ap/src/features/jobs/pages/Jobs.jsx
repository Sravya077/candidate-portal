import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { jobsAPI } from "../store/api/jobsAPI";
import {
  Search, MapPin, Briefcase, Building2, Clock, Users, Loader2, AlertCircle,
  DollarSign, Calendar, GraduationCap, Award, Tag, ExternalLink, CheckCircle2,
  FileText, Sparkles, TrendingUp, ArrowRight, Bookmark, Download, CalendarDays
} from "lucide-react";
import { toast } from "sonner";

const Jobs = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedJob, setSelectedJob] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [applyingJobId, setApplyingJobId] = useState(null);

  const handleApply = async (jobId, jobTitle, companyName) => {
    try {
      setApplyingJobId(jobId);
      await jobsAPI.applyToJob(jobId, {});
      toast.success("Application submitted successfully!", {
        description: `You have applied for ${jobTitle} at ${companyName}`
      });
      setIsDialogOpen(false);
    } catch (error) {
      console.error("Failed to apply for job:", error);
      toast.error(error.response?.data?.error || error.message || "Failed to apply for job");
    } finally {
      setApplyingJobId(null);
    }
  };

  // Fetch ALL jobs from API - CALL ONLY ONCE
  // Shows all jobs added by superadmin (no filtering by candidate permissions)
  const { data, isLoading, error } = useQuery({
    queryKey: ['all-jobs'],
    queryFn: async () => {
      console.log('📡 Calling /jobs/candidate API to get ALL jobs (ONCE)...');
      const response = await jobsAPI.getJobs();
      console.log('✅ Jobs API response received:', response?.jobs?.length || 0, 'jobs');
      return response.jobs || [];
    },
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    staleTime: Infinity,
    gcTime: 1000 * 60 * 60,
    retry: false,
    enabled: true,
  });

  const jobs = data || [];

  // Filter jobs based on search term
  const filteredJobs = jobs.filter((job) => {
    if (!searchTerm) return true;
    const searchLower = searchTerm.toLowerCase();
    return (
      (job.title || '').toLowerCase().includes(searchLower) ||
      (job.company || '').toLowerCase().includes(searchLower) ||
      (job.location || '').toLowerCase().includes(searchLower) ||
      (job.category || '').toLowerCase().includes(searchLower) ||
      (job.skills || '').toLowerCase().includes(searchLower)
    );
  });

  // Format experience range
  const formatExperience = (min, max) => {
    if (!min && !max) return 'Not specified';
    if (min && max) return `${min}-${max} years`;
    if (min) return `${min}+ years`;
    if (max) return `Up to ${max} years`;
    return 'Not specified';
  };

  // Format CTC range
  const formatCTC = (min, max) => {
    if (!min && !max) return 'Not disclosed';
    if (min && max) return `₹${min} - ${max} LPA`;
    if (min) return `₹${min}+ LPA`;
    if (max) return `Up to ₹${max} LPA`;
    return 'Not disclosed';
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch {
      return dateString;
    }
  };

  // Handle card click to show job details
  const handleCardClick = (job) => {
    setSelectedJob(job);
    setIsDialogOpen(true);
  };

  // Check if field is visible based on permissions
  const isFieldVisible = (fieldName, visibleFields) => {
    if (!visibleFields) return true; // Default to visible if no permissions set
    return visibleFields[fieldName] !== false;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
          <p className="text-sm text-muted-foreground">Loading jobs...</p>
        </div>
      </div>
    );
  }

  if (error) {
    const is429Error = error?.response?.status === 429;
    const errorMessage = is429Error
      ? 'Too many requests. Please wait a moment and try again.'
      : error?.message || 'Please try again later';

    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <AlertCircle className="h-12 w-12 mx-auto text-destructive" />
              <div>
                <h3 className="text-lg font-semibold">
                  {is429Error ? 'Too Many Requests' : 'Failed to load jobs'}
                </h3>
                <p className="text-sm text-muted-foreground mt-2">
                  {errorMessage}
                </p>
              </div>
              {!is429Error && (
                <Button onClick={() => window.location.reload()} variant="outline">
                  Retry
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="w-full px-3 sm:px-4 lg:px-6 py-3 sm:py-4">
        {/* Header */}
        <div className="mb-4">
          <h1 className="text-xl sm:text-2xl font-bold mb-1 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Browse Jobs
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            {filteredJobs.length} {filteredJobs.length === 1 ? 'job' : 'jobs'} available
          </p>
        </div>

        {/* Search */}
        <div className="mb-4">
          <div className="relative max-w-2xl">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder="Search jobs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 h-9 text-sm border focus:border-primary"
            />
          </div>
        </div>

        {/* Jobs Cards Grid - Beautiful & Responsive */}
        {filteredJobs.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-12 sm:py-16">
                <Briefcase className="h-16 w-16 sm:h-20 sm:w-20 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg sm:text-xl font-semibold mb-2">No jobs found</h3>
                <p className="text-sm sm:text-base text-muted-foreground">
                  {searchTerm ? 'Try adjusting your search terms' : 'No jobs are currently available'}
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredJobs.map((job, index) => {
              // Generate pastel colors for cards - matching the image exactly
              const pastelColors = [
                'bg-orange-100/80 dark:bg-orange-950/30',      // Amazon - peach/orange
                'bg-green-100/80 dark:bg-green-950/30',       // Google - light green
                'bg-purple-100/80 dark:bg-purple-950/30',      // Dribbble - light purple
                'bg-blue-100/80 dark:bg-blue-950/30',         // Twitter - light blue
                'bg-pink-100/80 dark:bg-pink-950/30',          // Airbnb - light pink
                'bg-gray-100/80 dark:bg-gray-800/30',         // Apple - light gray
              ];
              const topBgColor = pastelColors[index % pastelColors.length];

              return (
                <Card
                  key={job.id}
                  className="group flex flex-col cursor-pointer hover:shadow-lg transition-all duration-300 border border-gray-200 dark:border-gray-700 overflow-hidden bg-white dark:bg-gray-900 rounded-lg shadow-sm w-full max-w-[320px] mx-auto p-1 h-[260px]"
                  onClick={() => handleCardClick(job)}
                >
                  {/* Top Section - Fixed height with pastel background */}
                  <div className={`${topBgColor} flex flex-col flex-[3] rounded-t-lg`}>
                    {/* Company Name */}
                    {job.company && isFieldVisible('company', job.visibleFields) && (
                      <div className="px-3 pt-3 pb-0.5">
                        <span className="text-xs text-gray-700 dark:text-gray-300 font-medium truncate block">
                          {job.company}
                        </span>
                      </div>
                    )}

                    {/* Job Title and Company Logo - Same line */}
                    <div className="px-3 pb-2 flex items-start justify-between gap-2">
                      <CardTitle className="text-sm font-bold leading-tight flex-1 text-gray-900 dark:text-gray-100 line-clamp-2 min-h-[2.5rem]">
                        {job.title || 'N/A'}
                      </CardTitle>
                      {job.company && isFieldVisible('company', job.visibleFields) && (
                        <div className="w-9 h-9 rounded-full bg-black dark:bg-white flex items-center justify-center flex-shrink-0 shadow-sm">
                          <Building2 className="h-4 w-4 text-white dark:text-black" />
                        </div>
                      )}
                    </div>

                    {/* Tags/Badges - Compact, left-aligned */}
                    <div className="px-3 pb-2 flex flex-wrap gap-1">
                      {job.category && isFieldVisible('category', job.visibleFields) && (
                        <Badge className="text-[9px] px-1.5 py-0.5 h-4 bg-orange-200/60 dark:bg-orange-900/40 text-gray-800 dark:text-gray-200 border-0 rounded-md font-medium truncate max-w-[80px]">
                          {job.category}
                        </Badge>
                      )}
                      {job.workMode && isFieldVisible('workMode', job.visibleFields) && (
                        <Badge className="text-[9px] px-1.5 py-0.5 h-4 bg-orange-200/60 dark:bg-orange-900/40 text-gray-800 dark:text-gray-200 border-0 rounded-md font-medium truncate max-w-[80px]">
                          {job.workMode}
                        </Badge>
                      )}
                      {job.jobType && isFieldVisible('jobType', job.visibleFields) && (
                        <Badge className="text-[9px] px-1.5 py-0.5 h-4 bg-orange-200/60 dark:bg-orange-900/40 text-gray-800 dark:text-gray-200 border-0 rounded-md font-medium truncate max-w-[80px]">
                          {job.jobType}
                        </Badge>
                      )}
                      {(job.experienceMin || job.experienceMax) && isFieldVisible('experience', job.visibleFields) && (
                        <Badge className="text-[9px] px-1.5 py-0.5 h-4 bg-orange-200/60 dark:bg-orange-900/40 text-gray-800 dark:text-gray-200 border-0 rounded-md font-medium truncate max-w-[80px]">
                          {formatExperience(job.experienceMin, job.experienceMax)}
                        </Badge>
                      )}
                    </div>

                    {/* Additional Info - Posted Date, Expiry Date, Openings */}
                    <div className="px-3 pb-2 space-y-1">
                      {job.postedAt && isFieldVisible('deadline', job.visibleFields) && (
                        <div className="flex items-center gap-1.5 text-[9px] text-gray-600 dark:text-gray-400">
                          <CalendarDays className="h-2.5 w-2.5 flex-shrink-0" />
                          <span>Posted: {formatDate(job.postedAt)}</span>
                        </div>
                      )}
                      {job.deadline && isFieldVisible('deadline', job.visibleFields) && (
                        <div className="flex items-center gap-1.5 text-[9px] text-gray-600 dark:text-gray-400">
                          <Clock className="h-2.5 w-2.5 flex-shrink-0" />
                          <span>Expires: {formatDate(job.deadline)}</span>
                        </div>
                      )}
                      {job.openings && isFieldVisible('openings', job.visibleFields) && (
                        <div className="flex items-center gap-1.5 text-[9px] text-gray-600 dark:text-gray-400">
                          <Users className="h-2.5 w-2.5 flex-shrink-0" />
                          <span>{job.openings} Position{job.openings !== '1' ? 's' : ''} Available</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Bottom Section - Fixed height with white background */}
                  <div className="bg-white dark:bg-gray-900 flex-[1] px-3 py-3 rounded-b-lg flex flex-col justify-end">
                    {(job.ctcMin || job.ctcMax) && isFieldVisible('ctc', job.visibleFields) && (
                      <div className="text-sm font-bold text-gray-900 dark:text-gray-100 mb-1.5 truncate">
                        {formatCTC(job.ctcMin, job.ctcMax)}
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-2">
                      {job.location && isFieldVisible('location', job.visibleFields) && (
                        <div className="flex items-center gap-1 text-[10px] text-gray-600 dark:text-gray-400 min-w-0 flex-1">
                          <MapPin className="h-3 w-3 flex-shrink-0" />
                          <span className="truncate">{job.location}</span>
                        </div>
                      )}
                      <div className="flex gap-1.5 flex-shrink-0">
                        <Button
                          className="h-7 px-3 text-[10px] font-medium bg-black dark:bg-white text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors rounded-md whitespace-nowrap"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCardClick(job);
                          }}
                        >
                          Details
                        </Button>
                        <Button
                          className="h-7 px-3 text-[10px] font-medium bg-black dark:bg-white text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors rounded-md whitespace-nowrap"
                          size="sm"
                          disabled={applyingJobId === job.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleApply(job.id, job.title, job.company);
                          }}
                        >
                          {applyingJobId === job.id ? <Loader2 className="h-3 w-3 animate-spin" /> : "Apply"}
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Job Detail Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedJob && (
            <>
              <DialogHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <DialogTitle className="text-2xl sm:text-3xl font-bold mb-2">
                      {selectedJob.title || 'Job Title'}
                    </DialogTitle>
                    {selectedJob.company && isFieldVisible('company', selectedJob.visibleFields) && (
                      <DialogDescription className="text-base flex items-center gap-2 mt-2">
                        <Building2 className="h-5 w-5 text-primary" />
                        <span className="text-foreground font-semibold">{selectedJob.company}</span>
                      </DialogDescription>
                    )}
                  </div>
                  {selectedJob.category && isFieldVisible('category', selectedJob.visibleFields) && (
                    <Badge variant="secondary" className="text-sm bg-primary/10 text-primary border-primary/20">
                      {selectedJob.category}
                    </Badge>
                  )}
                </div>
              </DialogHeader>

              <div className="space-y-4 sm:space-y-6 mt-4">
                {/* Key Information Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                  {selectedJob.location && isFieldVisible('location', selectedJob.visibleFields) && (
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                      <MapPin className="h-5 w-5 text-primary flex-shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Location</p>
                        <p className="text-sm font-medium">{selectedJob.location}</p>
                      </div>
                    </div>
                  )}

                  {(selectedJob.experienceMin || selectedJob.experienceMax) && isFieldVisible('experience', selectedJob.visibleFields) && (
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                      <Briefcase className="h-5 w-5 text-primary flex-shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Experience</p>
                        <p className="text-sm font-medium">
                          {formatExperience(selectedJob.experienceMin, selectedJob.experienceMax)}
                        </p>
                      </div>
                    </div>
                  )}

                  {(selectedJob.ctcMin || selectedJob.ctcMax) && isFieldVisible('ctc', selectedJob.visibleFields) && (
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                      <DollarSign className="h-5 w-5 text-green-600 dark:text-green-400 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Salary</p>
                        <p className="text-sm font-medium">
                          {formatCTC(selectedJob.ctcMin, selectedJob.ctcMax)}
                        </p>
                      </div>
                    </div>
                  )}

                  {selectedJob.workMode && isFieldVisible('workMode', selectedJob.visibleFields) && (
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                      <TrendingUp className="h-5 w-5 text-primary flex-shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Work Mode</p>
                        <p className="text-sm font-medium">{selectedJob.workMode}</p>
                      </div>
                    </div>
                  )}

                  {selectedJob.jobType && isFieldVisible('jobType', selectedJob.visibleFields) && (
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                      <FileText className="h-5 w-5 text-primary flex-shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Job Type</p>
                        <p className="text-sm font-medium">{selectedJob.jobType}</p>
                      </div>
                    </div>
                  )}

                  {selectedJob.openings && isFieldVisible('openings', selectedJob.visibleFields) && (
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                      <Users className="h-5 w-5 text-primary flex-shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Openings</p>
                        <p className="text-sm font-medium">{selectedJob.openings}</p>
                      </div>
                    </div>
                  )}

                  {selectedJob.deadline && isFieldVisible('deadline', selectedJob.visibleFields) && (
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                      <Clock className="h-5 w-5 text-primary flex-shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Deadline</p>
                        <p className="text-sm font-medium">{formatDate(selectedJob.deadline)}</p>
                      </div>
                    </div>
                  )}
                </div>

                <Separator />

                {/* Description with Download Button */}
                {selectedJob.description && isFieldVisible('description', selectedJob.visibleFields) && (
                  <div>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4 mb-3">
                      <h3 className="text-base sm:text-lg font-semibold flex items-center gap-2">
                        <FileText className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0" />
                        Job Description
                      </h3>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full sm:w-auto"
                        onClick={() => {
                          // Create a blob with the job description
                          const blob = new Blob([selectedJob.description], { type: 'text/plain' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `${selectedJob.title || 'Job'}_Description.txt`;
                          document.body.appendChild(a);
                          a.click();
                          document.body.removeChild(a);
                          URL.revokeObjectURL(url);
                          toast.success("Job description downloaded!");
                        }}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Download JD
                      </Button>
                    </div>
                    <div className="prose prose-sm max-w-none bg-muted/50 p-4 rounded-lg">
                      <p className="text-sm sm:text-base text-foreground whitespace-pre-wrap leading-relaxed">
                        {selectedJob.description}
                      </p>
                    </div>
                  </div>
                )}

                {/* Skills */}
                {selectedJob.skills && isFieldVisible('skills', selectedJob.visibleFields) && (
                  <div>
                    <h3 className="text-base sm:text-lg font-semibold mb-3 flex items-center gap-2">
                      <Award className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0" />
                      Required Skills
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedJob.skills.split(',').map((skill, index) => (
                        <Badge key={index} variant="outline" className="text-xs sm:text-sm">
                          {skill.trim()}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Education */}
                {selectedJob.education && isFieldVisible('education', selectedJob.visibleFields) && (
                  <div>
                    <h3 className="text-base sm:text-lg font-semibold mb-3 flex items-center gap-2">
                      <GraduationCap className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0" />
                      Education Requirements
                    </h3>
                    <p className="text-sm sm:text-base text-muted-foreground">{selectedJob.education}</p>
                  </div>
                )}

                {/* Benefits */}
                {selectedJob.benefits && isFieldVisible('benefits', selectedJob.visibleFields) && (
                  <div>
                    <h3 className="text-base sm:text-lg font-semibold mb-3 flex items-center gap-2">
                      <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0" />
                      Benefits & Perks
                    </h3>
                    <div className="prose prose-sm max-w-none bg-muted/50 p-4 rounded-lg">
                      <p className="text-sm sm:text-base text-foreground whitespace-pre-wrap leading-relaxed">
                        {selectedJob.benefits}
                      </p>
                    </div>
                  </div>
                )}

                {/* Additional Fields */}
                {selectedJob.workShift && isFieldVisible('workShift', selectedJob.visibleFields) && (
                  <div>
                    <h3 className="text-base sm:text-lg font-semibold mb-2">Work Shift</h3>
                    <p className="text-sm sm:text-base text-muted-foreground">{selectedJob.workShift}</p>
                  </div>
                )}

                {selectedJob.noticePeriod && isFieldVisible('noticePeriod', selectedJob.visibleFields) && (
                  <div>
                    <h3 className="text-base sm:text-lg font-semibold mb-2">Notice Period</h3>
                    <p className="text-sm sm:text-base text-muted-foreground">{selectedJob.noticePeriod}</p>
                  </div>
                )}

                {selectedJob.tags && isFieldVisible('tags', selectedJob.visibleFields) && (
                  <div>
                    <h3 className="text-base sm:text-lg font-semibold mb-3 flex items-center gap-2">
                      <Tag className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0" />
                      Tags
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedJob.tags.split(',').map((tag, index) => (
                        <Badge key={index} variant="secondary" className="text-xs sm:text-sm">
                          {tag.trim()}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Posted Date and Expiry Date */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 pt-2 border-t">
                  {selectedJob.postedAt && (
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                      <CalendarDays className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Posted Date</p>
                        <p className="text-sm font-medium">{formatDate(selectedJob.postedAt)}</p>
                      </div>
                    </div>
                  )}
                  {selectedJob.deadline && isFieldVisible('deadline', selectedJob.visibleFields) && (
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                      <Clock className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Application Deadline</p>
                        <p className="text-sm font-medium">{formatDate(selectedJob.deadline)}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 mt-6 pt-6 border-t">
                <Button
                  className="flex-1 w-full sm:w-auto"
                  size="lg"
                  disabled={applyingJobId === selectedJob.id}
                  onClick={() => handleApply(selectedJob.id, selectedJob.title, selectedJob.company)}
                >
                  {applyingJobId === selectedJob.id ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                  )}
                  Apply Now
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Close
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Jobs;
