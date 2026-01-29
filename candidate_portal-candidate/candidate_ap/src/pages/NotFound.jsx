import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Home, Search, ArrowLeft } from "lucide-react";

const NotFound = () => {
  const navigate = useNavigate();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", window.location.pathname);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-accent/5 to-background flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl shadow-2xl border-2">
        <CardContent className="pt-12 pb-10">
          <div className="text-center space-y-6">
            {/* 404 Illustration */}
            <div className="relative">
              <h1 className="text-[150px] md:text-[200px] font-bold text-primary/10 leading-none">
                404
              </h1>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="p-6 rounded-full bg-primary/10">
                  <Search className="h-16 w-16 text-primary" />
                </div>
              </div>
            </div>

            {/* Message */}
            <div className="space-y-3">
              <h2 className="text-3xl md:text-4xl font-bold">Page Not Found</h2>
              <p className="text-muted-foreground text-lg max-w-md mx-auto">
                The page you're looking for doesn't exist or has been moved to a new location.
              </p>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
              <Button 
                size="lg" 
                onClick={() => navigate(-1)}
                variant="outline"
                className="shadow-md"
              >
                <ArrowLeft className="h-5 w-5 mr-2" />
                Go Back
              </Button>
              <Button 
                size="lg" 
                onClick={() => navigate("/home")}
                className="shadow-md"
              >
                <Home className="h-5 w-5 mr-2" />
                Go to Homepage
              </Button>
            </div>

            {/* Help Text */}
            <p className="text-sm text-muted-foreground pt-6">
              Need help? Try searching for jobs or exploring our learning resources.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default NotFound;
