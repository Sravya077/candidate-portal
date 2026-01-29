import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { GraduationCap, Video, Calendar, Podcast, Clock, Users, Star, Search, PlayCircle, MapPin, Mic, Filter, SlidersHorizontal, X, Loader2, CheckCircle2 } from "lucide-react";
import { learnAPI } from "../store/api/learnAPI";
import { useToast } from "@/hooks/use-toast";
import LearnPaymentDialog from "@/components/LearnPaymentDialog";

const Learn = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("courses");
  const [filterValue, setFilterValue] = useState("all");
  const [sortValue, setSortValue] = useState("popular");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilters, setSelectedFilters] = useState({
    category: [],
    level: [],
    language: [],
    status: [],
    priceRange: []
  });

  // Enrollment state
  const [enrolledItems, setEnrolledItems] = useState([]);
  const [enrollmentLoading, setEnrollmentLoading] = useState({});
  const [loadingEnrollments, setLoadingEnrollments] = useState(true);
  const [showMyEnrollments, setShowMyEnrollments] = useState(false);

  // Payment state
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedItemType, setSelectedItemType] = useState(null);

  // Data state
  const [items, setItems] = useState({
    courses: [],
    webinars: [],
    podcasts: [],
    events: []
  });
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoadingData(true);
        const [coursesRes, webinarsRes, podcastsRes, eventsRes] = await Promise.all([
          learnAPI.getCourses(),
          learnAPI.getWebinars(),
          learnAPI.getPodcasts(),
          learnAPI.getEvents()
        ]);

        setItems({
          courses: (coursesRes.success ? coursesRes.data : []) || [],
          webinars: (webinarsRes.success ? webinarsRes.data : []) || [],
          podcasts: (podcastsRes.success ? podcastsRes.data : []) || [],
          events: (eventsRes.success ? eventsRes.data : []) || []
        });
      } catch (error) {
        console.error("Failed to fetch learn items:", error);
        toast({
          title: "Error",
          description: "Failed to load courses and events",
          variant: "destructive"
        });
      } finally {
        setLoadingData(false);
      }
    };

    fetchData();
  }, []);

  const filterOptions = {
    courses: {
      category: ["Programming", "Data Science", "Web Development", "Mobile Development", "Design", "Business", "Marketing", "Other"],
      level: ["Beginner", "Intermediate", "Advanced", "All Levels"],
      language: ["English", "Hindi", "Spanish", "French", "Other"]
    },
    webinars: {
      status: ["upcoming", "live", "completed", "cancelled"]
    },
    podcasts: {
      category: ["Technology", "Career", "Business", "Education", "Entertainment", "Health", "Other"],
      status: ["published", "draft", "archived"]
    },
    events: {
      category: ["Conference", "Workshop", "Seminar", "Networking", "Expo", "Other"],
      status: ["upcoming", "ongoing", "completed", "cancelled"]
    }
  };

  const handleFilterChange = (category, value) => {
    setSelectedFilters(prev => {
      const currentValues = prev[category] || [];
      const newValues = currentValues.includes(value)
        ? currentValues.filter(v => v !== value)
        : [...currentValues, value];
      return { ...prev, [category]: newValues };
    });
  };

  const clearAllFilters = () => {
    setSelectedFilters({
      category: [],
      level: [],
      language: [],
      status: [],
      priceRange: []
    });
  };

  const activeFilterCount = Object.values(selectedFilters).flat().length;

  const getFilteredItems = () => {
    let filtered = items[activeTab] || [];

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(item =>
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.instructor && item.instructor.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (item.host && item.host.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (item.organizer && item.organizer.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    // Category filter
    if (selectedFilters.category.length > 0) {
      filtered = filtered.filter(item =>
        item.category && selectedFilters.category.includes(item.category)
      );
    }

    // Level filter (for courses)
    if (selectedFilters.level.length > 0 && activeTab === "courses") {
      filtered = filtered.filter(item =>
        item.level && selectedFilters.level.includes(item.level)
      );
    }

    // Language filter (for courses)
    if (selectedFilters.language.length > 0 && activeTab === "courses") {
      filtered = filtered.filter(item =>
        item.language && selectedFilters.language.includes(item.language)
      );
    }

    // Status filter
    if (selectedFilters.status.length > 0) {
      filtered = filtered.filter(item =>
        item.status && selectedFilters.status.includes(item.status)
      );
    }

    // Price filter
    if (filterValue === "free") {
      filtered = filtered.filter(item => item.price === 0);
    } else if (filterValue === "paid") {
      filtered = filtered.filter(item => item.price > 0);
    }

    // Sort
    if (sortValue === "newest") {
      filtered = [...filtered].sort((a, b) => new Date(b.date || b.scheduledDate || 0) - new Date(a.date || a.scheduledDate || 0));
    } else if (sortValue === "rating") {
      filtered = [...filtered].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortValue === "price-low") {
      filtered = [...filtered].sort((a, b) => (a.price || 0) - (b.price || 0));
    } else if (sortValue === "price-high") {
      filtered = [...filtered].sort((a, b) => (b.price || 0) - (a.price || 0));
    }

    return filtered;
  };

  const filteredItems = getFilteredItems();

  // Load enrollments on mount
  useEffect(() => {
    loadEnrollments();
  }, []);

  const loadEnrollments = async () => {
    try {
      setLoadingEnrollments(true);
      const response = await learnAPI.getEnrollments();
      if (response.success) {
        setEnrolledItems(response.data || []);
      }
    } catch (error) {
      console.error('Failed to load enrollments:', error);
    } finally {
      setLoadingEnrollments(false);
    }
  };

  // Check if item is enrolled
  const isItemEnrolled = (itemType, itemId) => {
    return enrolledItems.some(
      enrollment => enrollment.itemType === itemType && enrollment.itemId === String(itemId)
    );
  };

  // Get enrollment ID for an item
  const getEnrollmentId = (itemType, itemId) => {
    const enrollment = enrolledItems.find(
      e => e.itemType === itemType && e.itemId === String(itemId)
    );
    return enrollment?.id;
  };

  // Handle enrollment for any item type
  const handleEnrollment = async (item, itemType) => {



    // Check if item is paid
    if (item.price && item.price > 0) {
      // Open payment dialog for paid items
      setSelectedItem(item);
      setSelectedItemType(itemType);
      setPaymentDialogOpen(true);
      return;
    }

    console.log('🆓 Free item - enrolling directly');
    // Free item - enroll directly
    const loadingKey = `${itemType}-${item.id}`;

    try {
      setEnrollmentLoading(prev => ({ ...prev, [loadingKey]: true }));

      const response = await learnAPI.enrollInItem(itemType, item.id, item);

      if (response.success) {
        await loadEnrollments(); // Fetch fresh data from DB
        toast({
          title: "Success!",
          description: `Successfully ${itemType === 'course' ? 'enrolled in' : 'registered for'} ${item.title}`,
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error.message || `Failed to ${itemType === 'course' ? 'enroll' : 'register'}`,
        variant: "destructive"
      });
    } finally {
      setEnrollmentLoading(prev => ({ ...prev, [loadingKey]: false }));
    }
  };

  // Handle unenrollment
  const handleUnenroll = async (enrollmentId, itemTitle) => {
    try {
      const response = await learnAPI.removeEnrollment(enrollmentId);

      if (response.success) {
        await loadEnrollments(); // Fetch fresh data from DB
        toast({
          title: "Removed",
          description: `Removed enrollment from ${itemTitle}`,
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error.message || "Failed to remove enrollment",
        variant: "destructive"
      });
    }
  };

  // Get enrolled items by type
  const getEnrolledByType = (type) => {
    return enrolledItems.filter(e => e.itemType === type);
  };

  // Handle payment success and update UI
  const handlePaymentSuccess = async (enrollmentData) => {
    if (!selectedItem || !selectedItemType) return;

    if (enrollmentData) {
      // Normalize itemId to ensure it matches the string type used in isItemEnrolled
      // Normalize itemId to ensure it matches the string type used in isItemEnrolled
      await loadEnrollments();

      toast({
        title: "Enrollment Successful!",
        description: `You can now access ${selectedItem.title}`,
      });

      setPaymentDialogOpen(false);
      setSelectedItem(null);
      setSelectedItemType(null);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="w-full md:px-6 lg:px-8 xl:px-12 px-4 py-4 md:py-5">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="text-lg md:text-xl font-semibold">Learn & Grow</h1>
            <p className="text-xs text-muted-foreground">Expand your skills</p>
          </div>
        </div>

        {/* Search & Filter - Consistent minimalistic design */}
        <div className="flex gap-2 mb-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
            <Input
              placeholder="Search courses, webinars..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-10 text-sm bg-muted/50 border-0"
            />
          </div>
          <Popover>
            <PopoverTrigger asChild>
              <button
                className={`h-10 w-10 rounded-md flex items-center justify-center transition-colors ${activeFilterCount > 0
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

                {/* Category Filter */}
                {(activeTab === "courses" || activeTab === "podcasts" || activeTab === "events") && filterOptions[activeTab]?.category && (
                  <>
                    <div className="space-y-2">
                      <Label className="text-xs font-semibold">Category</Label>
                      <div className="space-y-1.5">
                        {filterOptions[activeTab].category.map((cat) => (
                          <div key={cat} className="flex items-center space-x-2">
                            <Checkbox
                              id={`cat-${cat}`}
                              checked={selectedFilters.category.includes(cat)}
                              onCheckedChange={() => handleFilterChange('category', cat)}
                            />
                            <label htmlFor={`cat-${cat}`} className="text-xs cursor-pointer leading-none">
                              {cat}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                    <Separator />
                  </>
                )}

                {/* Level Filter (Courses only) */}
                {activeTab === "courses" && (
                  <>
                    <div className="space-y-2">
                      <Label className="text-xs font-semibold">Level</Label>
                      <div className="space-y-1.5">
                        {filterOptions.courses.level.map((level) => (
                          <div key={level} className="flex items-center space-x-2">
                            <Checkbox
                              id={`level-${level}`}
                              checked={selectedFilters.level.includes(level)}
                              onCheckedChange={() => handleFilterChange('level', level)}
                            />
                            <label htmlFor={`level-${level}`} className="text-xs cursor-pointer leading-none">
                              {level}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                    <Separator />
                  </>
                )}

                {/* Language Filter (Courses only) */}
                {activeTab === "courses" && (
                  <>
                    <div className="space-y-2">
                      <Label className="text-xs font-semibold">Language</Label>
                      <div className="space-y-1.5">
                        {filterOptions.courses.language.map((lang) => (
                          <div key={lang} className="flex items-center space-x-2">
                            <Checkbox
                              id={`lang-${lang}`}
                              checked={selectedFilters.language.includes(lang)}
                              onCheckedChange={() => handleFilterChange('language', lang)}
                            />
                            <label htmlFor={`lang-${lang}`} className="text-xs cursor-pointer leading-none">
                              {lang}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                    <Separator />
                  </>
                )}

                {/* Status Filter */}
                {(activeTab === "webinars" || activeTab === "podcasts" || activeTab === "events") && filterOptions[activeTab]?.status && (
                  <>
                    <div className="space-y-2">
                      <Label className="text-xs font-semibold">Status</Label>
                      <div className="space-y-1.5">
                        {filterOptions[activeTab].status.map((status) => (
                          <div key={status} className="flex items-center space-x-2">
                            <Checkbox
                              id={`status-${status}`}
                              checked={selectedFilters.status.includes(status)}
                              onCheckedChange={() => handleFilterChange('status', status)}
                            />
                            <label htmlFor={`status-${status}`} className="text-xs cursor-pointer leading-none capitalize">
                              {status}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                    <Separator />
                  </>
                )}

                {/* Price Filter */}
                <div className="space-y-2">
                  <Label className="text-xs font-semibold">Price</Label>
                  <div className="space-y-1.5">
                    {["all", "free", "paid"].map((price) => (
                      <div key={price} className="flex items-center space-x-2">
                        <Checkbox
                          id={`price-${price}`}
                          checked={filterValue === price}
                          onCheckedChange={() => setFilterValue(price)}
                        />
                        <label htmlFor={`price-${price}`} className="text-xs cursor-pointer leading-none capitalize">
                          {price === "all" ? "All Prices" : price === "free" ? "Free Only" : "Paid Only"}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </PopoverContent>
          </Popover>
          <button
            className={`h-10 w-10 rounded-md flex items-center justify-center transition-colors ${sortValue !== "popular"
              ? "bg-primary text-primary-foreground"
              : "bg-muted/50 hover:bg-muted"
              }`}
            onClick={() => {
              const options = ["popular", "newest", "rating", "price-low", "price-high"];
              const currentIndex = options.indexOf(sortValue);
              const nextIndex = (currentIndex + 1) % options.length;
              setSortValue(options[nextIndex]);
            }}
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>
        </div>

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

        {/* Tabs - Full width */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-3">
          <TabsList className="h-10 bg-muted/50 w-full grid grid-cols-4">
            <TabsTrigger value="courses" className="text-sm">Courses</TabsTrigger>
            <TabsTrigger value="webinars" className="text-sm">Webinars</TabsTrigger>
            <TabsTrigger value="podcasts" className="text-sm">Podcasts</TabsTrigger>
            <TabsTrigger value="events" className="text-sm">Events</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Content */}
        <div className="space-y-2">
          {/* Courses */}
          {activeTab === "courses" && filteredItems.map((item) => (
            <Card key={item.id} className="border hover:shadow-md hover:border-primary/20 transition-all group">
              <CardContent className="p-3">
                <div className="flex items-start gap-3">
                  <div className="h-14 w-14 shrink-0 rounded-lg border bg-gradient-to-br from-primary/20 via-primary/10 to-primary/5 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <GraduationCap className="h-7 w-7 text-primary" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div className="flex-1">
                        <h3 className="font-semibold text-sm line-clamp-1 mb-0.5">{item.title}</h3>
                        <p className="text-xs text-muted-foreground">{item.instructor}</p>
                      </div>
                      <Badge variant={item.price === 0 ? "default" : "secondary"} className="text-xs h-5 px-1.5 shrink-0">
                        {item.price === 0 ? "Free" : `₹${item.price}`}
                      </Badge>
                    </div>

                    {item.description && (
                      <p className="text-xs text-muted-foreground mb-1.5 line-clamp-2">{item.description}</p>
                    )}

                    <div className="flex items-center gap-2.5 text-xs text-muted-foreground mb-1.5">
                      <span className="flex items-center gap-0.5">
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        {item.rating}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-0.5">
                        <Users className="h-3 w-3" />
                        {item.enrollments}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-0.5">
                        <Clock className="h-3 w-3" />
                        {item.duration}h
                      </span>
                      {item.category && (
                        <>
                          <span>•</span>
                          <Badge variant="outline" className="text-xs h-4 px-1">{item.category}</Badge>
                        </>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-1.5 border-t">
                      <div className="flex items-center gap-1.5">
                        <Badge variant="outline" className="text-xs h-5 px-1.5">{item.level}</Badge>
                        {item.language && (
                          <Badge variant="outline" className="text-xs h-5 px-1.5">{item.language}</Badge>
                        )}
                      </div>
                      <Button
                        size="sm"
                        className="h-7 text-xs px-3"
                        onClick={() => handleEnrollment(item, 'course')}
                        disabled={isItemEnrolled('course', item.id) || enrollmentLoading[`course-${item.id}`]}
                      >
                        {enrollmentLoading[`course-${item.id}`] ? (
                          <>
                            <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                            Enrolling...
                          </>
                        ) : isItemEnrolled('course', item.id) ? (
                          <>
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                            Enrolled
                          </>
                        ) : (
                          'Enroll'
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {/* Webinars */}
          {activeTab === "webinars" && filteredItems.map((item) => {
            const scheduledDate = new Date(item.scheduledDate);
            const dateStr = scheduledDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            const timeStr = scheduledDate.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
            const statusColors = {
              upcoming: "bg-green-500/10 text-green-600 border-green-500/20",
              live: "bg-red-500/10 text-red-600 border-red-500/20",
              completed: "bg-blue-500/10 text-blue-600 border-blue-500/20",
              cancelled: "bg-gray-500/10 text-gray-600 border-gray-500/20"
            };

            return (
              <Card key={item.id} className="border hover:shadow-md hover:border-primary/20 transition-all group">
                <CardContent className="p-3">
                  <div className="flex items-start gap-3">
                    <div className="h-14 w-14 shrink-0 rounded-lg border bg-gradient-to-br from-blue-500/20 via-blue-500/10 to-blue-500/5 flex items-center justify-center group-hover:scale-105 transition-transform">
                      <Video className="h-7 w-7 text-blue-600" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <div className="flex-1">
                          <h3 className="font-semibold text-sm line-clamp-1 mb-0.5">{item.title}</h3>
                          <p className="text-xs text-muted-foreground">{item.host}</p>
                        </div>
                        <Badge variant="outline" className={`text-xs h-5 px-1.5 ${statusColors[item.status] || statusColors.upcoming} shrink-0`}>
                          {item.status === "live" ? "Live" : item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-2.5 text-xs text-muted-foreground mb-1.5">
                        <span className="flex items-center gap-0.5">
                          <Calendar className="h-3 w-3" />
                          {dateStr}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-0.5">
                          <Clock className="h-3 w-3" />
                          {timeStr}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-0.5">
                          <Users className="h-3 w-3" />
                          {item.registrations}/{item.capacity}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-0.5">
                          <Clock className="h-3 w-3" />
                          {item.duration} min
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-1.5 border-t">
                        <span className="text-xs text-muted-foreground">
                          {item.price === 0 ? "Free" : `₹${item.price}`}
                        </span>
                        <Button
                          size="sm"
                          className="h-7 text-xs px-3"
                          onClick={() => handleEnrollment(item, 'webinar')}
                          disabled={isItemEnrolled('webinar', item.id) || enrollmentLoading[`webinar-${item.id}`]}
                        >
                          {enrollmentLoading[`webinar-${item.id}`] ? (
                            <>
                              <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                              Registering...
                            </>
                          ) : isItemEnrolled('webinar', item.id) ? (
                            <>
                              <CheckCircle2 className="h-3 w-3 mr-1" />
                              Registered
                            </>
                          ) : (
                            'Register'
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          {/* Podcasts */}
          {activeTab === "podcasts" && filteredItems.map((item) => {
            const statusColors = {
              published: "bg-green-500/10 text-green-600 border-green-500/20",
              draft: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
              archived: "bg-gray-500/10 text-gray-600 border-gray-500/20"
            };

            return (
              <Card key={item.id} className="border hover:shadow-md hover:border-primary/20 transition-all group">
                <CardContent className="p-3">
                  <div className="flex items-start gap-3">
                    <div className="h-14 w-14 shrink-0 rounded-lg border bg-gradient-to-br from-purple-500/20 via-purple-500/10 to-purple-500/5 flex items-center justify-center group-hover:scale-105 transition-transform">
                      <Mic className="h-7 w-7 text-purple-600" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <div className="flex-1">
                          <h3 className="font-semibold text-sm line-clamp-1 mb-0.5">{item.title}</h3>
                          <p className="text-xs text-muted-foreground">{item.host}</p>
                        </div>
                        <Badge variant="outline" className={`text-xs h-5 px-1.5 ${statusColors[item.status] || statusColors.published} shrink-0`}>
                          {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                        </Badge>
                      </div>

                      <p className="text-xs text-muted-foreground mb-1.5 line-clamp-2">{item.description}</p>

                      <div className="flex items-center gap-2.5 text-xs text-muted-foreground mb-1.5">
                        <span className="flex items-center gap-0.5">
                          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                          {item.rating}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-0.5">
                          <Clock className="h-3 w-3" />
                          {item.duration} min
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-0.5">
                          <Users className="h-3 w-3" />
                          {item.listeners}
                        </span>
                        {item.category && (
                          <>
                            <span>•</span>
                            <Badge variant="outline" className="text-xs h-4 px-1">{item.category}</Badge>
                          </>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-1.5 border-t">
                        <span className="text-xs text-muted-foreground">
                          {item.price === 0 ? "Free" : `₹${item.price}`}
                        </span>
                        <Button
                          size="sm"
                          className="h-7 text-xs px-3"
                          onClick={() => handleEnrollment(item, 'podcast')}
                          disabled={isItemEnrolled('podcast', item.id) || enrollmentLoading[`podcast-${item.id}`]}
                        >
                          {enrollmentLoading[`podcast-${item.id}`] ? (
                            <>
                              <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                              Loading...
                            </>
                          ) : isItemEnrolled('podcast', item.id) ? (
                            <>
                              <PlayCircle className="h-3 w-3 mr-1" />
                              Play
                            </>
                          ) : (
                            <>
                              <PlayCircle className="h-3 w-3 mr-1" />
                              Listen
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          {/* Events */}
          {activeTab === "events" && filteredItems.map((item) => {
            const eventDate = new Date(item.date);
            const dateStr = eventDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
            const timeStr = eventDate.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
            const statusColors = {
              upcoming: "bg-green-500/10 text-green-600 border-green-500/20",
              ongoing: "bg-blue-500/10 text-blue-600 border-blue-500/20",
              completed: "bg-gray-500/10 text-gray-600 border-gray-500/20",
              cancelled: "bg-red-500/10 text-red-600 border-red-500/20"
            };

            return (
              <Card key={item.id} className="border hover:shadow-md hover:border-primary/20 transition-all group">
                <CardContent className="p-3">
                  <div className="flex items-start gap-3">
                    <div className="h-14 w-14 shrink-0 rounded-lg border bg-gradient-to-br from-green-500/20 via-green-500/10 to-green-500/5 flex items-center justify-center group-hover:scale-105 transition-transform">
                      <Calendar className="h-7 w-7 text-green-600" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <div className="flex-1">
                          <h3 className="font-semibold text-sm line-clamp-1 mb-0.5">{item.title}</h3>
                          <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {item.location}
                          </p>
                          {item.organizer && (
                            <p className="text-xs text-muted-foreground mt-0.5">by {item.organizer}</p>
                          )}
                        </div>
                        <div className="flex flex-col gap-1 shrink-0">
                          {item.category && (
                            <Badge variant="outline" className="text-xs h-5 px-1.5">{item.category}</Badge>
                          )}
                          <Badge variant="outline" className={`text-xs h-5 px-1.5 ${statusColors[item.status] || statusColors.upcoming}`}>
                            {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                          </Badge>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 text-xs text-muted-foreground mb-1.5">
                        <span className="flex items-center gap-0.5">
                          <Calendar className="h-3 w-3" />
                          {dateStr}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-0.5">
                          <Clock className="h-3 w-3" />
                          {timeStr}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-0.5">
                          <Clock className="h-3 w-3" />
                          {item.duration}h
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-0.5">
                          <Users className="h-3 w-3" />
                          {item.attendees}/{item.capacity}
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-1.5 border-t">
                        <span className="text-xs text-muted-foreground">
                          {item.price === 0 ? "Free entry" : `₹${item.price}`}
                        </span>
                        <Button
                          size="sm"
                          className="h-7 text-xs px-3"
                          onClick={() => handleEnrollment(item, 'event')}
                          disabled={isItemEnrolled('event', item.id) || enrollmentLoading[`event-${item.id}`]}
                        >
                          {enrollmentLoading[`event-${item.id}`] ? (
                            <>
                              <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                              Registering...
                            </>
                          ) : isItemEnrolled('event', item.id) ? (
                            <>
                              <CheckCircle2 className="h-3 w-3 mr-1" />
                              Registered
                            </>
                          ) : (
                            'Register'
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* My Enrollments Section */}
        {enrolledItems.length > 0 && (
          <>
            <Separator className="my-6" />
            <div className="mt-6">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="text-lg md:text-xl font-semibold">My Enrollments</h2>
                  <p className="text-xs text-muted-foreground">
                    {enrolledItems.length} {enrolledItems.length === 1 ? 'item' : 'items'} enrolled
                  </p>
                </div>
              </div>

              <Tabs defaultValue="all" className="mb-3">
                <TabsList className="h-10 bg-muted/50 w-full grid grid-cols-5">
                  <TabsTrigger value="all" className="text-sm">
                    All ({enrolledItems.length})
                  </TabsTrigger>
                  <TabsTrigger value="course" className="text-sm">
                    Courses ({getEnrolledByType('course').length})
                  </TabsTrigger>
                  <TabsTrigger value="webinar" className="text-sm">
                    Webinars ({getEnrolledByType('webinar').length})
                  </TabsTrigger>
                  <TabsTrigger value="podcast" className="text-sm">
                    Podcasts ({getEnrolledByType('podcast').length})
                  </TabsTrigger>
                  <TabsTrigger value="event" className="text-sm">
                    Events ({getEnrolledByType('event').length})
                  </TabsTrigger>
                </TabsList>

                {/* All Enrollments */}
                <div className="space-y-2 mt-3">
                  {['all', 'course', 'webinar', 'podcast', 'event'].map(tabValue => (
                    <div key={tabValue} className={`space-y-2 ${tabValue === 'all' ? '' : 'hidden'}`} data-state={tabValue}>
                      {(tabValue === 'all' ? enrolledItems : getEnrolledByType(tabValue)).map((enrollment) => {
                        const itemData = enrollment.itemData ? (typeof enrollment.itemData === 'string' ? JSON.parse(enrollment.itemData) : enrollment.itemData) : {};
                        const enrolledDate = new Date(enrollment.enrolledAt);
                        const dateStr = enrolledDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

                        const iconMap = {
                          course: <GraduationCap className="h-6 w-6 text-primary" />,
                          webinar: <Video className="h-6 w-6 text-blue-600" />,
                          podcast: <Mic className="h-6 w-6 text-purple-600" />,
                          event: <Calendar className="h-6 w-6 text-green-600" />
                        };

                        const bgMap = {
                          course: "from-primary/20 via-primary/10 to-primary/5",
                          webinar: "from-blue-500/20 via-blue-500/10 to-blue-500/5",
                          podcast: "from-purple-500/20 via-purple-500/10 to-purple-500/5",
                          event: "from-green-500/20 via-green-500/10 to-green-500/5"
                        };

                        return (
                          <Card key={enrollment.id} className="border hover:shadow-md transition-all">
                            <CardContent className="p-3">
                              <div className="flex items-start gap-3">
                                <div className={`h-12 w-12 shrink-0 rounded-lg border bg-gradient-to-br ${bgMap[enrollment.itemType]} flex items-center justify-center`}>
                                  {iconMap[enrollment.itemType]}
                                </div>

                                <div className="flex-1 min-w-0">
                                  <div className="flex items-start justify-between gap-2 mb-1">
                                    <div className="flex-1">
                                      <h3 className="font-semibold text-sm line-clamp-1 mb-0.5">
                                        {enrollment.itemTitle || itemData.title || 'Untitled'}
                                      </h3>
                                      <p className="text-xs text-muted-foreground">
                                        Enrolled on {dateStr}
                                      </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <Badge variant="outline" className="text-xs h-5 px-1.5 capitalize">
                                        {enrollment.itemType}
                                      </Badge>
                                      <Badge variant="default" className="text-xs h-5 px-1.5">
                                        {enrollment.status}
                                      </Badge>
                                    </div>
                                  </div>

                                  <div className="flex items-center justify-between pt-1.5 border-t">
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                      {itemData.instructor && (
                                        <span>by {itemData.instructor}</span>
                                      )}
                                      {itemData.host && (
                                        <span>by {itemData.host}</span>
                                      )}
                                      {itemData.organizer && (
                                        <span>by {itemData.organizer}</span>
                                      )}
                                    </div>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      className="h-7 text-xs px-3"
                                      onClick={() => handleUnenroll(enrollment.id, enrollment.itemTitle || itemData.title)}
                                    >
                                      Remove
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </Tabs>
            </div>
          </>
        )}
      </div>

      {/* Payment Dialog */}
      <LearnPaymentDialog
        open={paymentDialogOpen}
        onClose={() => setPaymentDialogOpen(false)}
        item={selectedItem}
        itemType={selectedItemType}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </div>
  );
};

export default Learn;


