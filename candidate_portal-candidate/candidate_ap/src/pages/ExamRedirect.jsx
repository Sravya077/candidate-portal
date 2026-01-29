import { useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";

const ExamRedirect = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const type = searchParams.get("type") || "qwikhire";

  useEffect(() => {
    const redirect = async () => {
      // Mock session token generation for tracking purposes
      const sessionToken = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      toast.info("Preparing assessment instructions...");

      // Simulate a short preparation delay
      await new Promise(resolve => setTimeout(resolve, 800));

      // Redirect to the instruction page
      navigate(`/mock-exam?type=${type}&session=${sessionToken}`);
    };

    redirect();
  }, [type, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <div className="animate-spin h-12 w-12 border-4 border-primary border-t-transparent rounded-full mx-auto" />
        <p className="text-muted-foreground text-sm font-medium">Loading assessment details...</p>
      </div>
    </div>
  );
};

export default ExamRedirect;
