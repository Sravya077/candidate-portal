import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, CreditCard, CheckCircle, Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import axiosInstance from "@/config/axios.js";
import { verificationAPI } from "@/features/verification/store/api/verificationAPI.js";

const PANVerification = () => {
  const navigate = useNavigate();
  const [panNumber, setPanNumber] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch existing PAN data on mount
  useEffect(() => {
    const fetchExistingData = async () => {
      try {
        setIsLoading(true);
        const response = await verificationAPI.getMyDetails();
        const panDetails = response?.identificationDetails?.find(
          (detail) => detail.identificationType?.toUpperCase() === "PAN"
        );

        if (panDetails) {
          // Parse verification text if it's a JSON string
          let apiData = {};
          if (panDetails.verificationText) {
            try {
              const parsed = JSON.parse(panDetails.verificationText);
              apiData = parsed?.data || parsed || {};
            } catch (e) {
              // If not JSON, use the stored data directly
            }
          }

          setVerificationResult({
            panNumber: panDetails.documentNumber || apiData?.pan_number || apiData?.panNumber || "N/A",
            fullName: panDetails.fullName || apiData?.full_name || apiData?.fullName || apiData?.name || "N/A",
            // Prioritize API data for Father's Name if stored field is missing
            fatherName: apiData?.father_name || apiData?.fatherName || apiData?.fathers_name || apiData?.care_of || panDetails.fatherName || "N/A",
            dob: apiData?.dob || apiData?.date_of_birth || apiData?.dateOfBirth || panDetails.dateOfBirth || "DD/MM/YYYY",
            category: apiData?.category || panDetails.category || "N/A",
            request_id: apiData?.request_id || "",
            isVerified: panDetails.isVerified || false,
          });
          setPanNumber(panDetails.documentNumber || "");
        }
      } catch (error) {
        console.error("Failed to fetch existing PAN data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchExistingData();
  }, []);

  const handleVerify = async () => {
    if (!panNumber || panNumber.length !== 10) {
      toast.error("Please enter a valid 10-character PAN number");
      return;
    }

    setIsVerifying(true);

    try {
      // Step 1: Request verification from backend
      const response = await verificationAPI.panVerify(panNumber.toUpperCase());
      const apiData = response?.apiResponse || response?.data?.apiResponse || response?.data || response;
      const actualData = apiData?.data || apiData;

      if (!actualData || (apiData.status !== 'success' && apiData.error !== false)) {
        throw new Error(apiData.message || "PAN verification failed");
      }

      // Finalize state immediately without artificial OTP step
      setVerificationResult({
        panNumber: actualData.pan_number || actualData.panNumber || panNumber.toUpperCase(),
        fullName: actualData.full_name || actualData.fullName || actualData.name || "N/A",
        fatherName: actualData.father_name || actualData.fatherName || actualData.fathers_name || actualData.care_of || "N/A",
        dob: actualData.dob || actualData.date_of_birth || actualData.dateOfBirth || "DD/MM/YYYY",
        category: actualData.category || "N/A",
        request_id: actualData.request_id || "",
        isVerified: false, // Default to false until admin approves
      });

      toast.success("PAN verified successfully!");
    } catch (error) {
      console.error("PAN verification failed:", error);
      const message = error?.response?.data?.message || error?.response?.data?.error || error?.message || "PAN verification failed";
      toast.error(message);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="w-full px-3 md:px-4 py-4 md:py-5">
        {/* Header */}
        <div className="flex items-center gap-2 mb-3">
          <Button variant="ghost" size="sm" onClick={() => navigate("/verify/fill-details")} className="h-7 w-7 p-0">
            <ArrowLeft className="h-3.5 w-3.5" />
          </Button>
          <div>
            <h1 className="text-base md:text-lg font-semibold">PAN Card Verification</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Verify your PAN card number via QuickeKYC API</p>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : verificationResult ? (
          <div className="w-full max-w-lg mx-auto"> {/* Reduced width from 2xl to lg */}
            {/* PAN Card Style Display */}
            <Card className="border-2 border-blue-600/20 bg-gradient-to-br from-blue-50 to-white shadow-xl overflow-hidden scale-95 origin-top relative">
              <CardContent className="p-0">
                {/* PAN Card Header - Income Tax Department */}
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 bg-white/20 rounded-full flex items-center justify-center">
                        <CreditCard className="h-4 w-4" />
                      </div>
                      <div>
                        <h2 className="text-[10px] font-bold uppercase">Income Tax Department</h2>
                        <p className="text-[8px] opacity-90">GOVT. OF INDIA</p>
                      </div>
                    </div>
                    {/* Status Mark */}
                    <div className="w-5 h-5 rounded-full flex items-center justify-center shadow-sm border border-white/20 bg-yellow-500">
                      <CheckCircle className="h-3.5 w-3.5 text-white" />
                    </div>
                  </div>
                </div>

                {/* PAN Card Body */}
                <div className="p-3">
                  {/* PAN Number */}
                  <div className="text-center mb-3 border-b-2 border-dashed border-blue-200 pb-2">
                    <p className="text-[7px] text-blue-600 font-bold uppercase mb-0.5">Permanent Account Number Card</p>
                    <p className="text-xl font-bold text-gray-900 tracking-[0.15em] font-mono leading-none">
                      {verificationResult.panNumber}
                    </p>
                  </div>

                  {/* Main Content - Grid Layout */}
                  <div className="grid grid-cols-2 gap-x-6 gap-y-2 mt-2 px-2">
                    {/* Name */}
                    <div className="col-span-2">
                      <p className="text-[7px] text-blue-600 font-bold uppercase">Name / नाम</p>
                      <p className="text-[11px] font-bold text-gray-900 leading-tight uppercase">{verificationResult.fullName}</p>
                    </div>

                    {/* Father's Name */}
                    <div>
                      <p className="text-[7px] text-blue-600 font-bold uppercase">Father's Name / पिता का नाम</p>
                      <p className="text-[10px] font-bold text-gray-900 leading-tight uppercase">{verificationResult.fatherName || "N/A"}</p>
                    </div>

                    {/* Date of Birth */}
                    <div>
                      <p className="text-[7px] text-blue-600 font-bold uppercase">Date of Birth / जन्म तिथि</p>
                      <p className="text-[10px] font-bold text-gray-900 uppercase">{verificationResult.dob || "DD/MM/YYYY"}</p>
                    </div>

                    {/* Category */}
                    <div>
                      <p className="text-[7px] text-blue-600 font-bold uppercase">Category / श्रेणी</p>
                      <p className="text-[10px] font-bold text-gray-900 uppercase">{verificationResult.category}</p>
                    </div>
                  </div>

                  {/* Bottom Section */}
                  <div className="mt-4 pt-2 border-t border-gray-100 flex items-center justify-between opacity-60">
                    <span className="text-[6px] font-bold uppercase text-blue-600">Document Submitted</span>
                    <p className="text-[7px] text-gray-400 font-medium italic">Income Tax Dept</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Info Note */}
            <Card className="mt-3 border-blue-200 bg-blue-50/50">
              <CardContent className="p-3">
                <p className="text-[11px] text-muted-foreground text-center mb-3">
                  <span><span className="font-medium text-yellow-700">✓ Submitted:</span> Your PAN details have been verified and submitted.</span>
                </p>
                <Button
                  onClick={() => navigate("/verify/fill-details")}
                  className="w-full h-8 text-xs"
                  size="sm"
                >
                  Continue to Self-Filling Portal
                </Button>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="w-full max-w-sm mx-auto">
            <Card className="border shadow-sm">
              <CardHeader className="p-3 pb-2">
                <CardTitle className="flex items-center gap-1.5 text-xs font-bold">
                  <CreditCard className="h-4 w-4 text-primary" />
                  PAN Card Verification
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 p-3 pt-2">
                <div className="space-y-1">
                  <Label htmlFor="panNumber" className="text-[10px] font-bold uppercase text-muted-foreground">PAN Number *</Label>
                  <Input
                    id="panNumber"
                    placeholder="ABCDE1234F"
                    value={panNumber}
                    onChange={(e) => {
                      const value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
                      if (value.length <= 10) {
                        setPanNumber(value);
                      }
                    }}
                    maxLength={10}
                    className="bg-muted/30 font-mono text-sm h-12 px-4 placeholder:text-xs"
                    disabled={isVerifying}
                  />
                </div>


                <Button
                  onClick={handleVerify}
                  disabled={!panNumber || panNumber.length !== 10 || isVerifying}
                  className="w-full h-11 text-sm font-bold mt-2"
                >
                  {isVerifying ? (
                    <>
                      <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    "Submit PAN Details"
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default PANVerification;




