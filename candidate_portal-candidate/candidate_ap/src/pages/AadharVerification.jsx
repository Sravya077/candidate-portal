import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, IdCard, CheckCircle, Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import axiosInstance from "@/config/axios.js";
import { verificationAPI } from "@/features/verification/store/api/verificationAPI.js";

const AadharVerification = () => {
  const navigate = useNavigate();
  const [aadharNumber, setAadharNumber] = useState("");
  const [isGeneratingOTP, setIsGeneratingOTP] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showOTPInput, setShowOTPInput] = useState(false);
  const [otp, setOtp] = useState("");
  const [requestId, setRequestId] = useState("");

  // Fetch existing Aadhaar data on mount
  useEffect(() => {
    const fetchExistingData = async () => {
      try {
        setIsLoading(true);
        const response = await verificationAPI.getMyDetails();
        const aadhaarDetails = response?.identificationDetails?.find(
          (detail) => detail.identificationType?.toUpperCase() === "AADHAAR"
        );

        if (aadhaarDetails) {
          // Parse verification text if it's a JSON string
          let apiData = {};
          if (aadhaarDetails.verificationText) {
            try {
              apiData = JSON.parse(aadhaarDetails.verificationText);
            } catch (e) {
              // If not JSON, use the stored data directly
            }
          }

          // Format address object as string
          let addressString = "";
          if (apiData.address && typeof apiData.address === 'object') {
            const addr = apiData.address;
            const addressParts = [
              addr.house,
              addr.street,
              addr.loc,
              addr.vtc,
              addr.po,
              addr.dist,
              addr.state,
              addr.country
            ].filter(Boolean);
            addressString = addressParts.join(", ");
          } else if (typeof apiData.address === 'string') {
            addressString = apiData.address;
          } else if (aadhaarDetails.address) {
            addressString = aadhaarDetails.address;
          }

          setVerificationResult({
            aadharNumber: aadhaarDetails.documentNumber || apiData?.aadhaar_number || "",
            fullName: aadhaarDetails.fullName || apiData?.full_name || "",
            dob: aadhaarDetails.dateOfBirth || apiData?.dob || "",
            state: apiData?.address?.state || apiData?.state || "",
            address: addressString,
            gender: apiData?.gender || "",
            fatherName: apiData?.care_of ? `C/O ${apiData.care_of}` : (aadhaarDetails.fatherName || ""),
            profileImage: aadhaarDetails.photoUrl || (apiData?.profile_image ? `data:image/jpeg;base64,${apiData.profile_image}` : null),
            zip: apiData?.zip || "",
            shareCode: apiData?.share_code || "",
            mobileVerified: apiData?.mobile_verified || false,
            status: apiData?.status || "",
            requestId: apiData?.request_id || "",
            isVerified: aadhaarDetails.isVerified || false,
          });
          setAadharNumber(aadhaarDetails.documentNumber || apiData?.aadhaar_number || "");
        }
      } catch (error) {
        console.error("Failed to fetch existing Aadhaar data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchExistingData();
  }, []);

  const handleGenerateOTP = async () => {
    if (!aadharNumber || aadharNumber.length !== 12) {
      toast.error("Please enter a valid 12-digit Aadhaar number");
      return;
    }

    setIsGeneratingOTP(true);

    try {
      const response = await verificationAPI.aadhaarGenerateOTP(aadharNumber);

      if (response.status === 'success' || response.data?.status === 'success') {
        setRequestId(response.request_id || response.data?.request_id);
        setShowOTPInput(true);
        toast.success(response.message || response.data?.message || "OTP sent successfully!");
      } else {
        toast.error(response.message || response.data?.message || "Failed to generate OTP");
      }
      setIsGeneratingOTP(false);
    } catch (error) {
      console.error("OTP generation failed:", error);
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.message ||
        "Failed to generate OTP. Please try again.";
      toast.error(message);
      setIsGeneratingOTP(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!otp || otp.length !== 6) {
      toast.error("Please enter a valid 6-digit OTP");
      return;
    }

    if (!requestId) {
      toast.error("Request ID is missing. Please generate OTP again.");
      return;
    }

    setIsVerifying(true);

    try {
      const response = await verificationAPI.aadhaarVerifyOTP(otp, requestId);

      if (response.status === 'success' || response.data?.status === 'success') {
        const apiData = response.data || response.data?.data || {};

        // Format address object as string
        let addressString = "";
        if (apiData.address && typeof apiData.address === 'object') {
          const addr = apiData.address;
          const addressParts = [
            addr.house,
            addr.street,
            addr.loc,
            addr.vtc,
            addr.po,
            addr.dist,
            addr.state,
            addr.country
          ].filter(Boolean);
          addressString = addressParts.join(", ");
        } else if (typeof apiData.address === 'string') {
          addressString = apiData.address;
        }

        setVerificationResult({
          aadharNumber: apiData.aadhaar_number || aadharNumber,
          fullName: apiData.full_name || "",
          dob: apiData.dob || "",
          state: apiData.address?.state || apiData.state || "",
          address: addressString,
          gender: apiData.gender || "",
          fatherName: apiData.care_of ? `C/O ${apiData.care_of}` : "",
          profileImage: apiData.profile_image ? `data:image/jpeg;base64,${apiData.profile_image}` : null,
          zip: apiData.zip || "",
          shareCode: apiData.share_code || "",
          mobileVerified: apiData.mobile_verified || false,
          status: apiData.status || "",
          requestId: apiData.request_id || "",
          isVerified: false, // Default to false until admin approves
        });

        toast.success("Aadhaar verified successfully!");
        setShowOTPInput(false);
      } else {
        toast.error(response.data.message || "Aadhaar verification failed");
      }
      setIsVerifying(false);
    } catch (error) {
      console.error("Aadhaar verification failed:", error);
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.message ||
        "Aadhaar verification failed. Please try again.";
      toast.error(message);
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
            <h1 className="text-base md:text-lg font-semibold">Aadhaar Card Verification</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Verify your Aadhaar number via QuickeKYC API</p>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : verificationResult ? (
          <div className="w-full max-w-lg mx-auto">
            {/* Aadhaar Card Style Display */}
            <Card className="border-2 border-blue-600/20 bg-gradient-to-br from-blue-50 to-white shadow-xl overflow-hidden scale-95 origin-top">
              <CardContent className="p-0">
                {/* Aadhaar Card Header */}
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 bg-white/20 rounded-full flex items-center justify-center">
                        <IdCard className="h-4 w-4" />
                      </div>
                      <div>
                        <h2 className="text-[10px] font-bold uppercase">Government of India</h2>
                        <p className="text-[8px] opacity-90">भारत सरकार</p>
                      </div>
                    </div>
                    {/* Status Mark */}
                    <div className="w-5 h-5 rounded-full flex items-center justify-center shadow-sm border border-white/20 bg-yellow-500">
                      <CheckCircle className="h-3.5 w-3.5 text-white" />
                    </div>
                  </div>
                </div>

                {/* Aadhaar Card Body */}
                <div className="p-3">
                  <div className="flex gap-3">
                    {/* Left: Photo */}
                    <div className="shrink-0">
                      {verificationResult.profileImage ? (
                        <div className="w-20 h-24 border-2 border-blue-600 rounded bg-white p-0.5">
                          <img
                            src={verificationResult.profileImage}
                            alt="Profile"
                            className="w-full h-full object-cover rounded"
                          />
                        </div>
                      ) : (
                        <div className="w-20 h-24 border-2 border-blue-600 rounded bg-gray-100 flex items-center justify-center">
                          <IdCard className="h-6 w-6 text-gray-400" />
                        </div>
                      )}
                    </div>

                    {/* Right: Details */}
                    <div className="flex-1 space-y-1.5">
                      {/* Name */}
                      <div>
                        <p className="text-[7px] text-blue-600 font-bold uppercase">Name / नाम</p>
                        <p className="text-[11px] font-bold text-gray-900 leading-tight uppercase">{verificationResult.fullName}</p>
                      </div>

                      {/* DOB and Gender */}
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <p className="text-[7px] text-blue-600 font-bold uppercase">DOB / जन्म तिथि</p>
                          <p className="text-[10px] font-bold text-gray-900">{verificationResult.dob}</p>
                        </div>
                        <div>
                          <p className="text-[7px] text-blue-600 font-bold uppercase">Gender / लिंग</p>
                          <p className="text-[10px] font-bold text-gray-900">
                            {verificationResult.gender === 'M' || verificationResult.gender === 'MALE' ? 'Male' :
                              verificationResult.gender === 'F' || verificationResult.gender === 'FEMALE' ? 'Female' :
                                verificationResult.gender}
                          </p>
                        </div>
                      </div>

                      {/* Care Of */}
                      {verificationResult.fatherName && (
                        <div>
                          <p className="text-[7px] text-blue-600 font-bold uppercase">Care Of / संरक्षक</p>
                          <p className="text-[10px] font-bold text-gray-900 leading-tight uppercase">{verificationResult.fatherName}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Aadhaar Number */}
                  <div className="mt-3 pt-2 border-t-2 border-dashed border-blue-200 text-center">
                    <p className="text-[7px] text-blue-600 font-bold uppercase mb-0.5">Aadhaar No. / आधार संख्या</p>
                    <p className="text-lg font-bold text-gray-900 tracking-[0.2em] font-mono leading-none">
                      {verificationResult.aadharNumber?.slice(0, 4)} {verificationResult.aadharNumber?.slice(4, 8)} {verificationResult.aadharNumber?.slice(8, 12)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Compact Info Note */}
            <div className="mt-4 space-y-3">
              <p className="text-[10px] text-muted-foreground text-center">
                <span className="font-bold text-yellow-600">✓ Submitted:</span> Aadhaar details verified and submitted.
              </p>
              <Button
                onClick={() => navigate("/verify/fill-details")}
                className="w-full h-8 text-xs font-bold"
                size="sm"
              >
                Continue to Self-Filling Portal
              </Button>
            </div>
          </div>
        ) : (
          <div className="w-full max-w-sm mx-auto">
            <Card className="border shadow-sm">
              <CardHeader className="p-3 pb-2">
                <CardTitle className="flex items-center gap-1.5 text-xs font-bold">
                  <IdCard className="h-4 w-4 text-primary" />
                  Aadhaar Verification
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 p-3 pt-2">
                {!showOTPInput ? (
                  <>
                    <div className="space-y-1">
                      <Label htmlFor="aadharNumber" className="text-[10px] font-bold uppercase text-muted-foreground">Aadhaar Number *</Label>
                      <Input
                        id="aadharNumber"
                        placeholder="1234 5678 9012"
                        value={aadharNumber}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, "");
                          if (value.length <= 12) setAadharNumber(value);
                        }}
                        maxLength={12}
                        className="bg-muted/30 font-mono text-sm h-12 px-4 placeholder:text-xs"
                        disabled={isGeneratingOTP}
                      />
                    </div>


                    <Button
                      onClick={handleGenerateOTP}
                      disabled={!aadharNumber || aadharNumber.length !== 12 || isGeneratingOTP}
                      className="w-full h-11 text-sm font-bold mt-2"
                    >
                      {isGeneratingOTP ? (
                        <>
                          <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        "Submit Aadhaar Details"
                      )}
                    </Button>
                  </>
                ) : (
                  <>
                    <div className="space-y-1">
                      <Label htmlFor="otp" className="text-[10px] font-bold uppercase text-muted-foreground">Enter OTP *</Label>
                      <Input
                        id="otp"
                        placeholder="6-digit OTP"
                        value={otp}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, "");
                          if (value.length <= 6) setOtp(value);
                        }}
                        maxLength={6}
                        className="bg-muted/30 font-mono text-sm h-8 text-center tracking-[0.5em] placeholder:text-[10px]"
                        disabled={isVerifying}
                      />
                      <p className="text-[9px] text-muted-foreground text-center">
                        OTP sent to mobile linked with Aadhaar {aadharNumber}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        onClick={() => {
                          setShowOTPInput(false);
                          setOtp("");
                        }}
                        className="flex-1 h-8 text-xs font-bold"
                        disabled={isVerifying}
                      >
                        Back
                      </Button>
                      <Button
                        onClick={handleVerifyOTP}
                        disabled={!otp || otp.length !== 6 || isVerifying}
                        className="flex-1 h-8 text-xs font-bold"
                      >
                        {isVerifying ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          "Verify Aadhaar"
                        )}
                      </Button>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default AadharVerification;




