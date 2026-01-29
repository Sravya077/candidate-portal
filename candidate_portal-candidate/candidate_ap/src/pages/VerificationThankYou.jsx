import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, Mail, MessageSquare, FileText, ArrowRight, ShieldCheck } from "lucide-react";
import { verificationAPI } from "@/features/verification/store/api/verificationAPI.js";

const VerificationThankYou = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [hasChecked, setHasChecked] = useState(false);
  
  // Get payment details from location state or use defaults
  const paymentDetails = location.state || {
    verificationType: "Both Education & Experience",
    amount: 0,
    paymentId: `PAY_${Date.now()}`
  };

  // Check if payment was just completed - only show this page once after payment
  useEffect(() => {
    const checkPaymentStatus = async () => {
      try {
        const data = await verificationAPI.getMyVerification();
        
        // Check if education or experience is 1 (payment was done)
        const hasApplied = data.verificationStatusDetails && 
          (data.verificationStatusDetails.education === 1 || 
           data.verificationStatusDetails.experience === 1);
        
        // If payment is not done (both are 0), redirect to verify page
        // This prevents showing thank-you page if user navigates directly or refreshes
        if (!hasApplied && !location.state?.orderId && !location.state?.paymentId) {
          navigate("/verify", { replace: true });
          return;
        }
        
        setHasChecked(true);
      } catch (error) {
        console.error("Error checking payment status:", error);
        // If error, still show the page if we have state from navigation
        if (location.state?.orderId || location.state?.paymentId) {
          setHasChecked(true);
        } else {
          navigate("/verify", { replace: true });
        }
      }
    };

    checkPaymentStatus();
  }, [navigate, location.state]);

  useEffect(() => {
    // Auto-redirect after 10 seconds only if payment was successful
    if (hasChecked) {
      const timer = setTimeout(() => {
        navigate("/verify");
      }, 10000);

      return () => clearTimeout(timer);
    }
  }, [navigate, hasChecked]);

  // Don't render until we've checked payment status
  if (!hasChecked) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-8">
      <div className="max-w-2xl w-full">
        <Card className="border-2 border-green-500/20 bg-gradient-to-br from-green-500/10 via-green-500/5 to-transparent">
          <CardContent className="p-8 text-center">
            <div className="mb-6">
              <div className="mx-auto w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mb-4">
                <CheckCircle className="h-12 w-12 text-green-600" />
              </div>
              <h1 className="text-2xl font-bold mb-2">Payment Successful! 🎉</h1>
              <h2 className="text-lg font-semibold mb-2">Congratulations! Your Verification Unlocks Exciting Opportunities with TalentGrid Suite</h2>
              <p className="text-sm text-muted-foreground">
                Your verification application has been submitted successfully.
              </p>
            </div>

            {/* Payment Details */}
            <Card className="border bg-background mb-6">
              <CardContent className="p-4">
                <div className="space-y-3 text-left">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Verification Type:</span>
                    <span className="text-sm font-medium">{paymentDetails.verificationType}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Amount Paid:</span>
                    <span className="text-sm font-medium">
                      {paymentDetails.amount === 0 ? "FREE" : `₹${paymentDetails.amount}`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Payment ID:</span>
                    <span className="text-sm font-mono">{paymentDetails.paymentId}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Next Steps */}
            <div className="space-y-4 mb-6">
              <h3 className="font-semibold text-base">What's Next?</h3>
              
              <div className="space-y-3 text-left">
                <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/30">
                  <Mail className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">Check Your Email</p>
                    <p className="text-xs text-muted-foreground">
                      We've sent you detailed instructions and document preparation guidelines.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/30">
                  <MessageSquare className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">SMS Confirmation</p>
                    <p className="text-xs text-muted-foreground">
                      You'll receive an SMS with next steps and SPOC contact information.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/30">
                  <FileText className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">Prepare Documents</p>
                    <p className="text-xs text-muted-foreground">
                      Start preparing your documents: PAN Card, Aadhar Card, Education Certificates, Experience Letters, etc.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/30">
                  <ShieldCheck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">Verification Timeline</p>
                    <p className="text-xs text-muted-foreground">
                      The verification process takes approximately 5 days. Our SPOC will contact you for faster processing.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Info */}
            <div className="p-4 bg-primary/5 rounded-lg mb-6">
              <p className="text-xs text-muted-foreground mb-2">
                <span className="font-medium text-foreground">Need Help?</span> Contact our SPOC:
              </p>
              <div className="flex items-center justify-center gap-4 text-sm">
                <a 
                  href="https://wa.me/919606021147" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary hover:underline font-medium"
                >
                  📱 WhatsApp: +91 9606021147
                </a>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Button 
                onClick={() => navigate("/verify")}
                className="flex-1"
              >
                <ShieldCheck className="h-4 w-4 mr-2" />
                View Verification Status
              </Button>
              <Button 
                variant="outline"
                onClick={() => navigate("/verify/fill-details")}
                className="flex-1"
              >
                <FileText className="h-4 w-4 mr-2" />
                Self-Filling Portal
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>

            <p className="text-xs text-muted-foreground mt-4">
              You'll be redirected to verification page in 10 seconds...
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default VerificationThankYou;

