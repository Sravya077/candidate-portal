import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, CreditCard, Search, Filter, SlidersHorizontal, Calendar, DollarSign, GraduationCap, Video, Ticket } from "lucide-react";

const Orders = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterValue, setFilterValue] = useState("all");
  const [sortValue, setSortValue] = useState("recent");

  const orders = {
    credits: [
      { id: 1, type: "Credits", amount: 25, price: 9.99, date: "2024-10-28", status: "completed", paymentMethod: "UPI" },
      { id: 2, type: "Credits", amount: 10, price: 4.99, date: "2024-10-20", status: "completed", paymentMethod: "Card" },
      { id: 3, type: "Credits", amount: 50, price: 16.99, date: "2024-10-15", status: "completed", paymentMethod: "UPI" },
    ],
    courses: [
      { 
        id: 4, 
        type: "Course", 
        title: "React Advanced Patterns", 
        instructor: "Sarah Johnson", 
        price: 999, 
        date: "2024-10-25", 
        status: "active", 
        duration: "8h",
        purchasedOn: "2024-10-25",
        creditsUsed: 10,
        paymentReference: "INV-2024-4001",
        progress: 75,
        expiresOn: "2025-10-25",
        lastAccessedOn: "2024-12-15"
      },
      { 
        id: 5, 
        type: "Course", 
        title: "Full Stack Masterclass", 
        instructor: "Michael Chen", 
        price: 1499, 
        date: "2024-10-18", 
        status: "completed", 
        duration: "40h",
        purchasedOn: "2024-10-18",
        creditsUsed: 15,
        paymentReference: "INV-2024-4002",
        progress: 100,
        expiresOn: "2025-10-18",
        lastAccessedOn: "2024-12-10"
      },
    ],
    webinars: [
      { 
        id: 6, 
        type: "Webinar", 
        title: "Career Growth in Tech 2024", 
        host: "Sarah Johnson", 
        price: 0, 
        date: "2024-10-22", 
        status: "completed", 
        registrations: 450,
        purchasedOn: "2024-10-22",
        creditsUsed: 0,
        paymentReference: "INV-2024-4003",
        progress: 100
      },
      { 
        id: 7, 
        type: "Webinar", 
        title: "AI in Modern Development", 
        host: "Michael Chen", 
        price: 0, 
        date: "2024-10-12", 
        status: "registered", 
        registrations: 680,
        purchasedOn: "2024-10-12",
        creditsUsed: 0,
        paymentReference: "INV-2024-4004",
        progress: 0
      },
    ],
    events: [
      { 
        id: 8, 
        type: "Event", 
        title: "Tech Meetup 2024", 
        location: "Bangalore", 
        organizer: "Tech Events Inc.",
        price: 299, 
        date: "2024-10-08", 
        status: "active", 
        attendees: 250,
        purchasedOn: "2024-10-08",
        creditsUsed: 3,
        paymentReference: "INV-2024-4005",
        progress: 50
      },
    ]
  };

  const allOrders = [...orders.credits, ...orders.courses, ...orders.webinars, ...orders.events];
  
  const filteredOrders = allOrders.filter(order => {
    const matchesSearch = 
      (order.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
       order.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
       order.amount?.toString().includes(searchQuery));
    
    const matchesTab = 
      activeTab === "all" || 
      (activeTab === "credits" && order.type === "Credits") ||
      (activeTab === "courses" && order.type === "Course") ||
      (activeTab === "webinars" && order.type === "Webinar") ||
      (activeTab === "events" && order.type === "Event");
    
    return matchesSearch && matchesTab;
  });

  const getOrderIcon = (type) => {
    switch(type) {
      case "Credits": return CreditCard;
      case "Course": return GraduationCap;
      case "Webinar": return Video;
      case "Event": return Ticket;
      default: return CreditCard;
    }
  };

  const getOrderColor = (type) => {
    switch(type) {
      case "Credits": return "from-primary/20 via-primary/10 to-primary/5";
      case "Course": return "from-blue-500/20 via-blue-500/10 to-blue-500/5";
      case "Webinar": return "from-purple-500/20 via-purple-500/10 to-purple-500/5";
      case "Event": return "from-green-500/20 via-green-500/10 to-green-500/5";
      default: return "from-primary/20 via-primary/10 to-primary/5";
    }
  };

  const getOrderIconColor = (type) => {
    switch(type) {
      case "Credits": return "text-primary";
      case "Course": return "text-blue-600";
      case "Webinar": return "text-purple-600";
      case "Event": return "text-green-600";
      default: return "text-primary";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="w-full md:px-6 lg:px-8 xl:px-12 px-4 py-4 md:py-5">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => navigate("/me")} className="h-8 w-8 p-0">
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-lg md:text-xl font-semibold">Order History</h1>
              <p className="text-xs text-muted-foreground">{filteredOrders.length} purchases</p>
            </div>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="flex gap-2 mb-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search orders..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-10 text-sm bg-muted/50 border-0"
            />
          </div>
          <button 
            className={`h-10 w-10 rounded-md flex items-center justify-center transition-colors ${
              filterValue !== "all" 
                ? "bg-primary text-primary-foreground" 
                : "bg-muted/50 hover:bg-muted"
            }`}
            onClick={() => {
              const options = ["all", "this-month", "last-month", "this-year"];
              const currentIndex = options.indexOf(filterValue);
              const nextIndex = (currentIndex + 1) % options.length;
              setFilterValue(options[nextIndex]);
            }}
          >
            <Filter className="h-4 w-4" />
          </button>
          <button 
            className={`h-10 w-10 rounded-md flex items-center justify-center transition-colors ${
              sortValue !== "recent" 
                ? "bg-primary text-primary-foreground" 
                : "bg-muted/50 hover:bg-muted"
            }`}
            onClick={() => {
              const options = ["recent", "oldest", "amount-high", "amount-low"];
              const currentIndex = options.indexOf(sortValue);
              const nextIndex = (currentIndex + 1) % options.length;
              setSortValue(options[nextIndex]);
            }}
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-3">
          <TabsList className="h-10 bg-muted/50 w-full grid grid-cols-5">
            <TabsTrigger value="all" className="text-sm">All</TabsTrigger>
            <TabsTrigger value="credits" className="text-sm">Credits</TabsTrigger>
            <TabsTrigger value="courses" className="text-sm">Courses</TabsTrigger>
            <TabsTrigger value="webinars" className="text-sm">Webinars</TabsTrigger>
            <TabsTrigger value="events" className="text-sm">Events</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Orders List */}
        <div className="space-y-2">
          {filteredOrders.map((order) => {
            const Icon = getOrderIcon(order.type);
            const bgColor = getOrderColor(order.type);
            const iconColor = getOrderIconColor(order.type);
            
            return (
              <Card key={order.id} className="border hover:shadow-md hover:border-primary/20 transition-all group">
                <CardContent className="p-3">
                  <div className="flex items-start gap-3">
                    <div className={`h-14 w-14 shrink-0 rounded-lg border bg-gradient-to-br ${bgColor} flex items-center justify-center group-hover:scale-105 transition-transform`}>
                      <Icon className={`h-7 w-7 ${iconColor}`} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <div className="flex-1">
                          <h3 className="font-semibold text-sm line-clamp-1 mb-0.5">
                            {order.type === "Credits" 
                              ? `${order.amount} Credits` 
                              : order.title}
                          </h3>
                          <p className="text-xs text-muted-foreground">
                            {order.type === "Credits" && order.paymentMethod && `${order.paymentMethod} payment`}
                            {order.type === "Course" && order.instructor}
                            {order.type === "Webinar" && order.host}
                            {order.type === "Event" && order.location}
                          </p>
                        </div>
                        <Badge 
                          variant="outline" 
                          className={`text-xs h-5 px-1.5 shrink-0 ${
                            order.status === "completed" 
                              ? "bg-green-500/10 text-green-600 border-green-500/20"
                              : order.status === "active"
                              ? "bg-blue-500/10 text-blue-600 border-blue-500/20"
                              : order.status === "registered"
                              ? "bg-yellow-500/10 text-yellow-600 border-yellow-500/20"
                              : order.status === "refunded"
                              ? "bg-red-500/10 text-red-600 border-red-500/20"
                              : order.status === "expired"
                              ? "bg-gray-500/10 text-gray-600 border-gray-500/20"
                              : "bg-green-500/10 text-green-600 border-green-500/20"
                          }`}
                        >
                          {order.status ? order.status.charAt(0).toUpperCase() + order.status.slice(1) : "Completed"}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-2.5 text-xs text-muted-foreground mb-1.5">
                        <span className="flex items-center gap-0.5">
                          <Calendar className="h-3 w-3" />
                          {new Date(order.purchasedOn || order.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-0.5">
                          <DollarSign className="h-3 w-3" />
                          {order.price === 0 ? "Free" : `₹${order.price}`}
                        </span>
                        {order.duration && (
                          <>
                            <span>•</span>
                            <span>{order.duration}</span>
                          </>
                        )}
                        {order.creditsUsed !== undefined && (
                          <>
                            <span>•</span>
                            <span>{order.creditsUsed} credits</span>
                          </>
                        )}
                        {order.progress !== undefined && order.type !== "Credits" && (
                          <>
                            <span>•</span>
                            <span>{order.progress}% complete</span>
                          </>
                        )}
                        {order.expiresOn && (
                          <>
                            <span>•</span>
                            <span>Expires: {new Date(order.expiresOn).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                          </>
                        )}
                        {order.lastAccessedOn && (
                          <>
                            <span>•</span>
                            <span>Last accessed: {new Date(order.lastAccessedOn).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                          </>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-1.5 border-t">
                        <div className="flex items-center gap-1.5">
                          <Badge variant="secondary" className="text-xs h-5 px-1.5">{order.type}</Badge>
                          {order.paymentReference && (
                            <span className="text-xs text-muted-foreground">{order.paymentReference}</span>
                          )}
                        </div>
                        <Button size="sm" variant="ghost" className="h-7 text-xs px-3">
                          View Details
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Orders;
