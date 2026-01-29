import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ArrowLeft, ShieldCheck, Shield, CreditCard, Info, CheckCircle, IdCard, FileText, Briefcase } from "lucide-react";
import { toast } from "sonner";
import { verificationAPI } from "@/features/verification/store/api/verificationAPI.js";
import { useEffect } from "react";
import RazorpayPayment from "@/components/RazorpayPayment.jsx";
import { useAuth } from "@/contexts/AuthContext.jsx";

const VerificationPayment = () => {
  const navigate = useNavigate();
  const { auth } = useAuth();
  const [selectedItems, setSelectedItems] = useState([]); // only 1 allowed
  const [includeCriminal, setIncludeCriminal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [verificationId, setVerificationId] = useState(null);
  const [candidateId, setCandidateId] = useState(null);
  const [showPayment, setShowPayment] = useState(false);

  // Verification options - Only Education, Experience, and optional PVC
  const verificationOptions = [
    {
      id: 1,
      name: "Markscard / Education",
      description: "Verify your education details and marks cards",
      amount: 0,
      icon: FileText,
      value: "education"
    },
    {
      id: 2,
      name: "Experience",
      description: "Verify your work experience and employment history",
      amount: 0,
      icon: Briefcase,
      value: "experience"
    }
  ];

  const criminalVerification = {
    name: "Criminal Record Verification (PVC)",
    description: "Police Verification Certificate",
    amount: 0, // Currently FREE
    icon: Shield
  };

  const totalAmount = 1; // Set to 1 rupee for testing

  // Check if already applied for verification
  useEffect(() => {
    const checkPaymentStatus = async () => {
      try {
        const myVerification = await verificationAPI.getMyVerification();
        
        // Check if education OR experience is 1 (already applied)
        const hasApplied = myVerification?.verificationStatusDetails && 
          (myVerification.verificationStatusDetails.education === 1 || 
           myVerification.verificationStatusDetails.experience === 1);
        
        if (hasApplied) {
          setHasApplied(true);
          // Redirect to verify page (not thank-you) if already applied
          // Thank-you page should only show immediately after payment
          navigate("/verify", { replace: true });
        }
      } catch (error) {
        console.error("Error checking payment status:", error);
      } finally {
        setIsChecking(false);
      }
    };
    checkPaymentStatus();
  }, [navigate]);

  const toggleMainSelection = (value) => {
    if (selectedItems.includes(value)) {
      setSelectedItems([]);
      return;
    }
    // Only allow 1 selection
    setSelectedItems([value]);
  };

  const handlePaymentSuccess = (message, data) => {
    toast.success(message || "Payment successful!");
    setShowPayment(false);
    
    // Get selected verification type labels
    const selectedLabels = verificationOptions
      .filter(opt => selectedItems.includes(opt.value))
      .map(opt => opt.name);
    
    if (includeCriminal) {
      selectedLabels.push(criminalVerification.name);
    }
    
    // Navigate to thank you page with payment details
    navigate("/verify/thank-you", {
      state: {
        verificationType: selectedLabels.join(", ") || "Verification",
        amount: totalAmount,
        orderId: data?.orderId || data?.paymentId,
        paymentId: data?.paymentId,
        justCompleted: true // Flag to indicate payment was just completed
      },
      replace: true // Replace current history entry
    });
  };

  const handlePaymentError = (error) => {
    toast.error(error || "Payment failed. Please try again.");
    setShowPayment(false);
  };

  const handlePaymentClick = async () => {
    if (selectedItems.length === 0) {
      toast.error("Please select at least one verification");
      return;
    }

    setIsProcessing(true);

    try {
      // Ensure verification record exists and get its ID and candidateId
      const myVerification = await verificationAPI.getMyVerification();

      if (!myVerification?.verificationId || !myVerification?.candidateId) {
        toast.error("Failed to get verification details. Please try again.");
        setIsProcessing(false);
        return;
      }

      const { verificationId: vId, candidateId: cId } = myVerification;
      setVerificationId(vId);
      setCandidateId(cId);
      setShowPayment(true);
    } catch (error) {
      console.error("Error getting verification details:", error);
      toast.error(error.message || "Failed to get verification details");
    } finally {
      setIsProcessing(false);
    }
  };


  // Show loading state while checking payment status
  if (isChecking) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="w-full md:px-6 lg:px-8 xl:px-10 px-3 py-3 md:py-4">
        <TooltipProvider>
          {/* Header */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => navigate("/verify")} className="h-7 w-7 p-0">
                <ArrowLeft className="h-3.5 w-3.5" />
              </Button>
              <h1 className="text-base md:text-lg font-semibold">Select Your Verification</h1>
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  className="inline-flex items-center justify-center rounded-full border border-muted-foreground/30 h-7 w-7 text-muted-foreground hover:bg-muted/60"
                  aria-label="Verification process info"
                >
                  <Info className="h-4 w-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent className="max-w-xs text-xs leading-relaxed">
                <p className="font-semibold mb-1">Verification Process</p>
                <p className="mb-2">
                  After you apply, you'll receive instructions via email and SMS. Our team will guide you through the
                  document submission process.
                </p>
                <div className="flex flex-wrap items-center gap-1 text-[11px] text-muted-foreground">
                  <span>📧 Email notification</span>
                  <span>•</span>
                  <span>📱 SMS notification</span>
                  <span>•</span>
                  <span>💬 WhatsApp: +91 9606021147</span>
                </div>
              </TooltipContent>
            </Tooltip>
          </div>
        </TooltipProvider>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 md:gap-4">
          {/* Left Column - All selections in a single box */}
          <div className="lg:col-span-2">
            <Card className="border">
              <CardHeader className="py-2 px-3 pb-1.5">
                <CardTitle className="text-sm flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  Select Verification Items
                </CardTitle>
                <p className="text-xs text-muted-foreground mt-0.5">Select one verification item. Criminal Verification is optional.</p>
              </CardHeader>
              <CardContent className="px-3 pb-3 pt-2">
                <div className="space-y-2">
                  {verificationOptions.map((option) => {
                    const Icon = option.icon;
                    const checked = selectedItems.includes(option.value);
                    return (
                      <Label
                        key={option.id}
                        htmlFor={`option-${option.id}`}
                        className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border-2 cursor-pointer transition-all ${
                          checked ? "border-primary bg-primary/5" : "border-muted hover:border-primary/30"
                        }`}
                        onClick={() => toggleMainSelection(option.value)}
                      >
                        <Checkbox
                          id={`option-${option.id}`}
                          checked={checked}
                          onCheckedChange={() => toggleMainSelection(option.value)}
                          className="mt-0.5"
                        />
                        <div className="flex items-center justify-between flex-1 gap-1.5">
                          <div className="flex items-center gap-1.5">
                            <Icon className="h-4 w-4 text-primary shrink-0" />
                            <span className="font-semibold text-xs">{option.name}</span>
                          </div>
                          <Badge variant="default" className="text-[10px] h-4 px-1">
                            ₹{totalAmount}
                          </Badge>
                        </div>
                      </Label>
                    );
                  })}

                  {/* Criminal Verification in same box */}
                  <Label
                    htmlFor="criminal-verification"
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border-2 cursor-pointer transition-all ${
                      includeCriminal ? "border-primary bg-primary/5" : "border-muted hover:border-primary/30"
                    }`}
                    onClick={() => setIncludeCriminal(!includeCriminal)}
                  >
                    <Checkbox
                      id="criminal-verification"
                      checked={includeCriminal}
                      onCheckedChange={(checked) => setIncludeCriminal(checked)}
                      className="mt-0.5"
                    />
                    <div className="flex items-center justify-between flex-1 gap-1.5">
                      <div className="flex items-center gap-1.5">
                        <Shield className="h-4 w-4 text-primary shrink-0" />
                        <span className="font-semibold text-xs">{criminalVerification.name}</span>
                      </div>
                      <Badge variant="default" className="text-[10px] h-4 px-1">
                        FREE
                      </Badge>
                    </div>
                  </Label>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Summary & Action */}
          <div className="lg:col-span-1">
            <Card className="border sticky top-2 md:top-4">
              <CardHeader className="py-2 px-3 pb-1.5">
                <CardTitle className="text-sm">Payment Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 px-3 pb-3 pt-2">
                {/* Selected Options */}
                <div className="space-y-1.5">
                  {selectedItems.length > 0 ? (
                    verificationOptions
                      .filter(opt => selectedItems.includes(opt.value))
                      .map(opt => (
                        <div key={opt.id} className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">{opt.name}</span>
                          <span className="font-medium">₹{totalAmount}</span>
                        </div>
                      ))
                  ) : (
                    <p className="text-xs text-muted-foreground text-center py-1.5">No items selected</p>
                  )}
                  {includeCriminal && (
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">{criminalVerification.name}</span>
                      <span className="font-medium">FREE</span>
                    </div>
                  )}
                </div>

                <Separator />

                {/* Total */}
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-xs">Total Amount</span>
                  <span className="text-base font-bold text-primary">₹{totalAmount}</span>
                </div>

                {/* Payment Button or Razorpay Component */}
                {!showPayment ? (
                  <Button
                    onClick={handlePaymentClick}
                    disabled={selectedItems.length === 0 || isProcessing}
                    className="w-full h-9 text-xs"
                  >
                    {isProcessing ? (
                      <>
                        <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-white mr-1.5"></div>
                        Loading...
                      </>
                    ) : (
                      <>
                        <CreditCard className="h-3.5 w-3.5 mr-1.5" />
                        Pay ₹{totalAmount} & Apply
                      </>
                    )}
                  </Button>
                ) : (
                  <div className="mt-2">
                    <RazorpayPayment
                      candidateId={candidateId || auth.user?.id}
                      amount={totalAmount}
                      verificationId={verificationId}
                      selectedItems={selectedItems}
                      includeCriminal={includeCriminal}
                      onSuccess={handlePaymentSuccess}
                      onError={handlePaymentError}
                    />
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* What's Included */}
        <Card className="border mt-3">
          <CardHeader className="py-2 px-3 pb-1.5">
            <CardTitle className="text-sm">What's Included in Verification</CardTitle>
          </CardHeader>
          <CardContent className="px-3 pb-3 pt-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-3">
              <div className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-xs">Document Verification</p>
                  <p className="text-[11px] text-muted-foreground">All submitted documents verified by our team</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-xs">Background Check</p>
                  <p className="text-[11px] text-muted-foreground">Comprehensive verification of your credentials</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-xs">Verification Badge</p>
                  <p className="text-[11px] text-muted-foreground">Downloadable badge for your resume</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-xs">Digital CV</p>
                  <p className="text-[11px] text-muted-foreground">Shareable verified profile link</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default VerificationPayment;

