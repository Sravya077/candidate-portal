import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, AlertCircle, CheckCircle, QrCode, Copy, FileText, User, GraduationCap, Briefcase, Phone, Shield, ExternalLink, Award, Clock, Eye, Download, ArrowRight } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { useRef } from "react";
import { verificationAPI } from "../store/api/verificationAPI.js";

const Verify = () => {
  const { verify, auth, updateVerifyStatus } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isFetching = useRef(false);

  // Debug: Log component render
  console.log('🎯 Verify component rendered', {
    pathname: location.pathname,
    isAuthenticated: auth.isAuthenticated,
    user: auth.user
  });

  const [loading, setLoading] = useState(true);
  const [verificationId, setVerificationId] = useState(null);
  const [candidateId, setCandidateId] = useState(null);
  const [appliedForVerification, setAppliedForVerification] = useState(null); // null = not checked yet
  const [appliedItems, setAppliedItems] = useState([]); // Track which items were applied (education, experience, pvc)
  const [identificationDetails, setIdentificationDetails] = useState({
    pan: null,
    aadhaar: null,
    photo: null
  });

  // Section statuses - in future this can be hydrated from API
  const [sectionStatuses, setSectionStatuses] = useState({
    identification: { submissionStatus: 0, verificationStatus: 0 }, // 0 = not submitted, 1 = submitted
    personal: { submissionStatus: 0, verificationStatus: 0 },        // verificationStatus: 0 = pending, 1 = verified, 2 = failed
    educational: { submissionStatus: 0, verificationStatus: 0 },
    experience: { submissionStatus: 0, verificationStatus: 0 },
    emergency: { submissionStatus: 0, verificationStatus: 0 },
    criminal: { submissionStatus: 0, verificationStatus: 0 }
  });

  const handleCopyLink = () => {
    const link = `${window.location.origin}/digital-cv/${verify.digitalCVUsername || auth.user?.mobile}`;
    navigator.clipboard.writeText(link);
    toast.success("Link copied!");
  };

  const verificationSections = [
    {
      key: "identification",
      title: "Identification Details",
      icon: FileText,
      description: "PAN Card, Aadhar Card, Profile Photo",
      viewPage: "/verify/fill-details"
    },
    {
      key: "personal",
      title: "Personal Details",
      icon: User,
      description: "Name, DOB, Address, Family details",
      viewPage: "/verify/view/personal"
    },
    {
      key: "educational",
      title: "Educational Details",
      icon: GraduationCap,
      description: "Qualifications, Certificates, Institutes",
      viewPage: "/verify/view/education"
    },
    {
      key: "experience",
      title: "Experience Details",
      icon: Briefcase,
      description: "Employment history, Companies, Documents",
      viewPage: "/verify/view/experience"
    },
    {
      key: "emergency",
      title: "Emergency Details",
      icon: Phone,
      description: "Emergency contacts and relations",
      viewPage: "/verify/view/emergency"
    },
    {
      key: "criminal",
      title: "Criminal Verification",
      icon: Shield,
      description: "Police Verification Certificate (PVC)",
      viewPage: "/verify/view/criminal"
    }
  ];

  const getSectionStatus = (sectionKey) => {
    // Special handling for "identification" section - check PAN, Aadhaar, and Photo
    if (sectionKey === "identification") {
      const hasPan = !!identificationDetails.pan;
      const hasAadhaar = !!identificationDetails.aadhaar;
      const hasPhoto = !!identificationDetails.photo;
      const allComplete = hasPan && hasAadhaar && hasPhoto;

      // Status calculation
      let statusText = "Submission Pending";
      let badgeColor = "orange";
      let sectionColor = "yellow";
      let statusIcon = Clock;

      if (hasPan && hasAadhaar) {
        if (sectionStatuses[sectionKey]?.verificationStatus === 1) {
          statusText = "Verified";
          badgeColor = "green";
          sectionColor = "green";
          statusIcon = CheckCircle;
        } else {
          statusText = "Submitted";
          badgeColor = "blue";
          sectionColor = "blue";
          statusIcon = CheckCircle;
        }
      } else if (hasPan || hasAadhaar || hasPhoto) {
        statusText = "Draft Started";
        badgeColor = "orange";
        sectionColor = "yellow";
      }

      return {
        color: sectionColor,
        border: `border-${sectionColor}-500/30`,
        bg: `bg-${sectionColor}-500/5`,
        icon: statusIcon,
        iconColor: `text-${sectionColor}-600`,
        status: statusText,
        statusText: statusText,
        statusBadgeColor: badgeColor,
        action: "view",
        disabled: false
      };
    }


    const section = sectionStatuses[sectionKey];

    // Blue: Not Submitted (submissionStatus === 0)
    if (section.submissionStatus === 0) {
      return {
        color: "blue",
        border: "border-blue-500/30",
        bg: "bg-blue-500/5",
        icon: AlertCircle,
        iconColor: "text-blue-600",
        status: "Not Submitted",
        statusText: "Not Submitted",
        statusBadgeColor: "orange", // Orange badge for "Not Submitted"
        action: "view",
        disabled: false
      };
    }

    // Yellow: Submitted/Pending (submitted, verification pending)
    if (section.submissionStatus === 1 && section.verificationStatus === 0) {
      return {
        color: "yellow",
        border: "border-yellow-500/30",
        bg: "bg-yellow-500/5",
        icon: Clock,
        iconColor: "text-yellow-600",
        iconColor: "text-yellow-600",
        status: "Submitted",
        statusText: "Submitted",
        statusBadgeColor: "yellow", // Yellow badge for "Submitted"
        action: "view",
        disabled: false
      };
    }

    // Green: Completed (Verified)
    if (section.verificationStatus === 1) {
      return {
        color: "green",
        border: "border-green-500/30",
        bg: "bg-green-500/5",
        icon: CheckCircle,
        iconColor: "text-green-600",
        status: "Completed",
        statusText: "Completed",
        statusBadgeColor: "green", // Green badge for "Completed"
        action: "view",
        disabled: false
      };
    }

    // Red: Rejected (Failed)
    if (section.verificationStatus === 2) {
      return {
        color: "red",
        border: "border-red-500/30",
        bg: "bg-red-500/5",
        icon: AlertCircle,
        iconColor: "text-red-600",
        status: "Rejected",
        statusText: "Rejected",
        statusBadgeColor: "red", // Red badge for "Rejected"
        action: "view",
        disabled: false
      };
    }

    // Default: Not Submitted (Blue box, Orange badge)
    return {
      color: "blue",
      border: "border-blue-500/30",
      bg: "bg-blue-500/5",
      icon: AlertCircle,
      iconColor: "text-blue-600",
      status: "Not Submitted",
      statusText: "Not Submitted",
      statusBadgeColor: "orange", // Orange badge for default
      action: "view",
      disabled: false
    };
  };


  // Get or create verification record on mount - stores verification_id and candidate_id
  const initVerification = async (silent = false) => {
    if (isFetching.current) return;
    isFetching.current = true;
    setLoading(true);
    try {
      console.log('🔄 Calling API: GET /verifications/my-verification');
      console.log('📡 Making request to backend...');
      const data = await verificationAPI.getMyVerification();
      console.log('📥 API Response received:', data);
      console.log('✅ Payment API response - Verification record loaded:', {
        verificationId: data.verificationId,
        candidateId: data.candidateId,
        verificationStatus: data.verificationStatus,
        appliedForVerification: data.appliedForVerification,
        statusDetails: data.verificationStatusDetails
      });

      // Store verification_id and candidate_id in state
      setVerificationId(data.verificationId);
      setCandidateId(data.candidateId);

      // Check if candidate needs to apply for verification
      // Logic: If education = 0 AND experience = 0 → show "Get Verified"
      //        If education = 1 OR experience = 1 → show "Self-Filling Portal"
      let needsVerification = true;
      let hasApplied = false;

      // Track which items were applied
      const appliedItemsList = [];

      if (data.verificationStatusDetails) {
        const education = data.verificationStatusDetails.education;
        const experience = data.verificationStatusDetails.experience;
        const pvc = data.verificationStatusDetails.pvc;

        // Track applied items
        if (education === 1) {
          appliedItemsList.push('Education');
        }
        if (experience === 1) {
          appliedItemsList.push('Experience');
        }
        if (pvc === 1) {
          appliedItemsList.push('Criminal Verification (PVC)');
        }

        // If education OR experience is 1, they have applied
        if (education === 1 || experience === 1) {
          hasApplied = true;
          needsVerification = false;
        }
        // If both education AND experience are 0, they need verification
        else if (education === 0 && experience === 0) {
          hasApplied = false;
          needsVerification = true;
        }
      } else if (data.appliedForVerification) {
        // Fallback: if appliedForVerification is true from backend
        hasApplied = true;
        needsVerification = false;
      }

      console.log('💰 Payment status check:', {
        appliedForVerification: data.appliedForVerification,
        needsVerification: needsVerification,
        verificationStatus: data.verificationStatus,
        statusDetails: data.verificationStatusDetails,
        hasApplied: hasApplied,
        appliedItems: appliedItemsList
      });

      setAppliedForVerification(hasApplied);
      setAppliedItems(appliedItemsList);

      // Update verification status based on fullyverify_status
      if (data.verificationStatusDetails) {
        const fullyVerified = data.verificationStatusDetails.fullyverify_status === 1;
        if (fullyVerified) {
          updateVerifyStatus({ status: "verified" });
        } else if (hasApplied) {
          updateVerifyStatus({ status: "pending" });
        } else {
          updateVerifyStatus({ status: "not_started" });
        }
      } else if (data.verificationStatus) {
        updateVerifyStatus({ status: data.verificationStatus });
      }

      // Fetch identification details (PAN, Aadhaar, Photo) and update section statuses if applied
      if (hasApplied) {
        try {
          const details = await verificationAPI.getMyDetails();

          // Check PAN
          const panDetails = details?.identificationDetails?.find(
            (detail) => detail.identificationType === "PAN"
          );

          // Check Aadhaar
          const aadhaarDetails = details?.identificationDetails?.find(
            (detail) => detail.identificationType === "AADHAAR" || detail.identificationType === "Aadhaar"
          );

          // Check Photo (from documents)
          const documents = details?.documents || [];
          const photoDocument = documents.find(doc =>
            (doc.documentType?.toLowerCase().includes("photo") ||
              doc.documentType?.toLowerCase().includes("profile")) &&
            (doc.documentCategory === "identification" || doc.documentCategory === "Identification")
          );

          setIdentificationDetails({
            pan: panDetails || null,
            aadhaar: aadhaarDetails || null,
            photo: photoDocument || null
          });

          // Update section statuses based on backend data
          const personalDetails = details?.personalDetails?.[0];
          const emergencyContacts = details?.emergencyContacts || [];
          const educationData = details?.education || [];
          const experienceData = details?.experience || [];

          const educationDocs = documents.filter(doc =>
            doc.documentCategory?.toLowerCase() === 'education'
          );
          const experienceDocs = documents.filter(doc =>
            doc.documentCategory?.toLowerCase() === 'experience'
          );
          const criminalDocs = documents.filter(doc =>
            doc.documentCategory?.toLowerCase() === 'criminal'
          );

          setSectionStatuses({
            identification: {
              submissionStatus: (panDetails || aadhaarDetails || photoDocument) ? 1 : 0,
              verificationStatus: 0 // Will be updated when superadmin verifies
            },
            personal: {
              submissionStatus: personalDetails ? 1 : 0,
              verificationStatus: personalDetails?.is_verified ? 1 : 0
            },
            educational: {
              submissionStatus: (educationData.length > 0 || educationDocs.length > 0) ? 1 : 0,
              verificationStatus: educationDocs.some(doc => doc.status === 'verified') ? 1 : 0
            },
            experience: {
              submissionStatus: (experienceData.length > 0 || experienceDocs.length > 0) ? 1 : 0,
              verificationStatus: experienceDocs.some(doc => doc.status === 'verified') ? 1 : 0
            },
            emergency: {
              submissionStatus: emergencyContacts.length > 0 ? 1 : 0,
              verificationStatus: emergencyContacts.some(contact => contact.is_verified) ? 1 : 0
            },
            criminal: {
              submissionStatus: criminalDocs.length > 0 ? 1 : 0,
              verificationStatus: criminalDocs.some(doc => doc.status === 'verified') ? 1 : 0
            }
          });
        } catch (error) {
          console.error('Failed to fetch identification details:', error);
          // Non-blocking error
        }
      }
    } catch (error) {
      console.error('❌ Failed to load verification record:', error);
      setAppliedForVerification(false); // Default to not applied so page isn't empty

      // Silence toast if it's a 404 (likely no record yet, which is fine)
      if (!silent && error.response?.status !== 404) {
        toast.error('Failed to load verification record');
      }
    } finally {
      setLoading(false);
      isFetching.current = false;
    }
  };

  // Call API whenever component mounts or route changes to /verify
  // This is the main trigger - call when pathname is /verify
  useEffect(() => {
    console.log('🔍 Verify component useEffect triggered:', {
      pathname: location.pathname,
      isAuthenticated: auth.isAuthenticated,
      shouldCallAPI: location.pathname === '/verify' && auth.isAuthenticated
    });

    // Only call API if we're on /verify route and user is authenticated
    // Backend will extract user ID from JWT token, so we only need to check isAuthenticated
    if (location.pathname === '/verify' && auth.isAuthenticated) {
      console.log('📍 On /verify route - calling API GET /verifications/my-verification');
      console.log('🔄 This API will show what verification items the candidate has applied for');
      console.log('🔑 Backend will extract user ID from JWT token in Authorization header');

      // Force call payment API immediately when route changes
      // This calls GET /verifications/my-verification which checks payment status
      initVerification(true); // Initial call can be silent if it's a 404
    } else {
      if (location.pathname !== '/verify') {
        console.log('⏭️ Not on /verify route, skipping API call. Current path:', location.pathname);
      } else if (!auth.isAuthenticated) {
        console.warn('⚠️ Cannot call API - user not authenticated');
      }
    }
  }, [location.pathname, auth.isAuthenticated]);

  // Refresh verification status when page gains focus (user returns from thank you page)
  useEffect(() => {
    const handleFocus = () => {
      if (auth.isAuthenticated && auth.user?.id) {
        initVerification();
      }
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [auth.isAuthenticated, auth.user?.id, updateVerifyStatus]);


  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
          <p className="text-sm text-muted-foreground animate-pulse">Loading verification profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="w-full md:px-6 lg:px-8 xl:px-12 px-4 py-4 md:py-5">
        {/* Header */}
        <div className="mb-3 md:mb-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" />
              <h1 className="text-base md:text-lg font-semibold">Profile Verification</h1>
            </div>
            <div className="flex items-center gap-2">
              {verify.status === "verified" && (
                <Badge className="bg-green-600 text-white text-xs h-6 px-3 flex items-center gap-1.5">
                  <ShieldCheck className="h-3 w-3" />
                  Verified
                </Badge>
              )}
              {verify.status === "pending" && (
                <Badge variant="outline" className="bg-yellow-500/10 text-yellow-700 border-yellow-500/20 text-xs h-6 px-3">
                  <Clock className="h-3 w-3 mr-1" />
                  In Progress
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Show different UI based on appliedForVerification status */}
        {/* Case 1: NOT Applied (education === 0 AND experience === 0) - Show Welcome Box with Get Verified */}
        {appliedForVerification === false && (
          <>
            <Card className="border-2 border-primary/20 bg-primary/5 mb-3">
              <CardContent className="p-3 md:p-4 text-center">
                <h2 className="text-base md:text-lg font-semibold mb-1.5">Welcome To TalentGrid Suite</h2>
                <h3 className="text-sm md:text-base font-medium mb-1.5">Unlock Your Opportunities</h3>
                <p className="text-xs text-muted-foreground mb-3">
                  Get verified and access exclusive opportunities for courses, events, jobs, and internships tailored just for you.
                </p>
                <Button
                  onClick={() => navigate("/verify/payment")}
                  className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 text-xs md:text-sm"
                >
                  <ShieldCheck className="h-3.5 w-3.5 mr-1.5" />
                  Get Verified
                </Button>
                <p className="text-xs text-muted-foreground mt-2">
                  Select verification items and complete payment to get verified.
                </p>
              </CardContent>
            </Card>

            {/* Verification Sections - Show all 6 sections in blue when payment not done */}
            <Card className="border-2 border-blue-500/30 bg-blue-500/5 mb-3">
              <CardContent className="p-3">
                <h3 className="font-semibold text-sm mb-2">Verification Sections</h3>
                <p className="text-xs text-muted-foreground mb-3">
                  Complete these 6 sections to get verified. The verification process takes approximately 5 days.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {verificationSections.map((section) => {
                    const Icon = section.icon;
                    return (
                      <div
                        key={section.key}
                        className="flex items-center justify-between p-2 rounded-lg border-2 border-blue-500/30 bg-blue-500/5 cursor-pointer hover:shadow-md transition-all group"
                        onClick={() => navigate(section.viewPage)}
                      >
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          <div className="shrink-0 w-7 h-7 rounded-lg bg-background flex items-center justify-center text-blue-600">
                            <Icon className="h-3.5 w-3.5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-xs line-clamp-1 mb-0.5">{section.title}</p>
                            <p className="text-[11px] text-muted-foreground line-clamp-1">{section.description}</p>
                          </div>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 text-blue-400 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {/* Case 2: Applied (education === 1 OR experience === 1) but NOT Fully Verified */}
        {appliedForVerification === true && verify.status !== "verified" && (
          <>
            {/* 1. Applied For Verification Box - Show what items they applied for */}
            <Card className="border-2 border-yellow-500/20 bg-yellow-500/5 mb-3">
              <CardContent className="p-3 md:p-4">
                <div className="flex items-start gap-3">
                  <div className="p-3 rounded-full bg-yellow-500/20 shrink-0">
                    <Clock className="h-6 w-6 text-yellow-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-base mb-1">You Have Applied For Verification</h3>
                    <h4 className="font-medium text-sm mb-3">Verification In Progress ⭐</h4>

                    {/* Applied Items Section - More Prominent */}
                    <div className="mb-3 p-3 bg-background/50 rounded-lg border border-yellow-500/20">
                      <p className="text-sm font-semibold text-foreground mb-2.5 flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        Applied Verification Items:
                      </p>
                      {appliedItems.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {appliedItems.map((item, index) => (
                            <Badge key={index} className="bg-primary text-primary-foreground text-xs h-7 px-3 font-medium">
                              <CheckCircle className="h-3.5 w-3.5 mr-1.5" />
                              {item}
                            </Badge>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-muted-foreground">No items applied yet.</p>
                      )}
                    </div>

                    <p className="text-xs text-muted-foreground">
                      The time taken for verification is 5 days. Please stay in contact with our SPOC for faster verification.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 2. Self-Filling Portal (eKYC) Section */}
            <Card className="border-2 border-primary/20 bg-primary/5 mb-3">
              <CardContent className="p-3 md:p-4 text-center">
                <h2 className="text-base md:text-lg font-semibold mb-1.5">Self-Filling Portal (eKYC)</h2>
                <p className="text-xs text-muted-foreground mb-3">
                  Complete your verification details to proceed with verification.
                </p>
                <Button
                  onClick={() => navigate("/verify/fill-details")}
                  className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 text-xs md:text-sm"
                >
                  <FileText className="h-3.5 w-3.5 mr-1.5" />
                  Open Self-Filling Portal
                </Button>
              </CardContent>
            </Card>

            {/* 3. Verification Status Section */}
            <Card className="border mb-3">
              <CardContent className="p-3">
                <h3 className="font-semibold text-sm mb-2">Verification Status</h3>
                <p className="text-xs text-muted-foreground mb-3">
                  Track the progress of each verification section below.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {verificationSections.map((section) => {
                    const Icon = section.icon;
                    const status = getSectionStatus(section.key);
                    return (
                      <div
                        key={section.key}
                        className={`flex items-center gap-2 p-2 rounded-lg border-2 ${status?.border || "border-muted"} ${status?.bg || "bg-muted/20"} cursor-pointer hover:shadow-md transition-all`}
                        onClick={() => {
                          if (section.viewPage && status?.action === "view") {
                            navigate(section.viewPage);
                          }
                        }}
                      >
                        <div className={`shrink-0 w-7 h-7 rounded-lg bg-background flex items-center justify-center ${status?.iconColor || "text-muted-foreground"}`}>
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 mb-0.5">
                            <p className="font-medium text-xs line-clamp-1">{section.title}</p>
                            <Badge
                              variant="outline"
                              className={`text-[10px] h-4 px-1 ${status?.statusBadgeColor === "green"
                                ? "bg-green-500/10 text-green-600 border-green-500/20"
                                : status?.statusBadgeColor === "red"
                                  ? "bg-red-500/10 text-red-600 border-red-500/20"
                                  : status?.statusBadgeColor === "orange"
                                    ? "bg-orange-500/10 text-orange-600 border-orange-500/20"
                                    : "bg-yellow-500/10 text-yellow-600 border-yellow-500/20"
                                }`}
                            >
                              {status?.statusText || "Not Submitted"}
                            </Badge>
                          </div>
                          <p className="text-[11px] text-muted-foreground line-clamp-1">{section.description}</p>
                        </div>
                        {status?.action === "view" && (
                          <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

          </>
        )}

        {/* State 3: Verified - Fully Verified */}
        {verify.status === "verified" && (
          <>
            <Card className="border-2 border-green-500/20 bg-gradient-to-br from-green-500/10 via-green-500/5 to-transparent mb-3">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="p-3 rounded-full bg-green-500/20 shrink-0">
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-base">Congratulations</h3>
                      <Badge className="bg-green-600 text-white text-xs h-5 px-2">
                        <ShieldCheck className="h-3 w-3 mr-1" />
                        Verified
                      </Badge>
                    </div>
                    <h4 className="font-medium text-sm mb-2">Your Verified ⭐</h4>
                    <p className="text-xs text-muted-foreground mb-3">
                      Please Download Your Badge and Digital CV, and Upgrade your resume with the badge.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        onClick={() => navigate(`/digital-cv/${verify.digitalCVUsername || auth.user?.mobile}`)}
                        className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 text-sm"
                      >
                        <Award className="h-4 w-4 mr-2" />
                        Digital CV
                        <ExternalLink className="h-3 w-3 ml-2" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-9 text-sm"
                        onClick={() => {
                          toast.info("Badge download will be implemented");
                          // In real app: navigate("/verify/badge");
                        }}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Badge
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-9 text-sm"
                        onClick={() => {
                          document.getElementById("verified-details")?.scrollIntoView({ behavior: "smooth" });
                        }}
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View Verified Details
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-9 text-sm"
                        onClick={async () => {
                          try {
                            toast.loading("Applying for reverification...");
                            await verificationAPI.reverifyCandidate();
                            toast.dismiss();
                            toast.success("You can now upload new documents for verification");
                            // Refresh state to show "In Progress"
                            initVerification();
                          } catch (error) {
                            toast.dismiss();
                            console.error("Reverification error:", error);
                            toast.error("Failed to apply for reverification");
                          }
                        }}
                      >
                        <ShieldCheck className="h-4 w-4 mr-2" />
                        Apply for Reverification
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Digital CV Section */}
            <Card className="border mb-3">
              <CardContent className="p-3">
                <div className="flex items-center gap-2 mb-3">
                  <QrCode className="h-4 w-4 text-primary" />
                  <h3 className="font-semibold text-sm">Your Digital CV</h3>
                </div>
                <div className="p-3 rounded-lg bg-muted/50 mb-3 border">
                  <p className="text-xs text-muted-foreground mb-1.5">Your unique shareable link:</p>
                  <div className="flex items-center gap-2">
                    <p className="font-mono text-xs text-primary break-all flex-1">
                      {window.location.origin}/digital-cv/{verify.digitalCVUsername || auth.user?.mobile}
                    </p>
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0 shrink-0" onClick={handleCopyLink}>
                      <Copy className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <Button variant="outline" size="sm" className="h-auto py-3 flex-col gap-1.5"
                    onClick={() => window.open(`/digital-cv/${verify.digitalCVUsername || auth.user?.mobile}`, '_blank')}>
                    <FileText className="h-4 w-4" />
                    <span className="text-xs">Preview</span>
                  </Button>
                  <Button variant="outline" size="sm" className="h-auto py-3 flex-col gap-1.5" onClick={handleCopyLink}>
                    <Copy className="h-4 w-4" />
                    <span className="text-xs">Copy Link</span>
                  </Button>
                  <Button variant="outline" size="sm" className="h-auto py-3 flex-col gap-1.5"
                    onClick={() => toast.info("QR Code feature coming soon!")}>
                    <QrCode className="h-4 w-4" />
                    <span className="text-xs">QR Code</span>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Verified Details Status */}
            <Card id="verified-details" className="border mb-3">
              <CardContent className="p-3">
                <h3 className="font-semibold text-sm mb-3">Verified Details</h3>
                <p className="text-xs text-muted-foreground mb-3">
                  All your verified information is available below. Click to view details.
                </p>
                <div className="space-y-2">
                  {verificationSections.map((section) => {
                    const status = getSectionStatus(section.key);
                    const StatusIcon = status?.icon || CheckCircle;

                    return (
                      <div
                        key={section.key}
                        className={`p-3 rounded-lg border-2 ${status?.border || "border-green-500/30"} ${status?.bg || "bg-green-500/5"} transition-all cursor-pointer hover:shadow-md`}
                        onClick={() => navigate(section.viewPage)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3 flex-1">
                            <div className={`p-2 rounded-lg bg-background ${status?.iconColor || "text-green-600"}`}>
                              <StatusIcon className="h-4 w-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm">{section.title}</p>
                              <p className="text-xs text-muted-foreground">{status?.status || "Verification successful"}</p>
                            </div>
                          </div>
                          <Button variant="ghost" size="sm" className="h-7 text-xs">
                            <Eye className="h-3 w-3 mr-1" />
                            View
                            <ArrowRight className="h-3 w-3 ml-1" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

          </>
        )}

        {/* State 4: Rejected - Needs Update */}
        {verify.status === "rejected" && (
          <Card className="border-2 border-destructive/20 bg-destructive/5">
            <CardContent className="p-4 text-center">
              <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-3" />
              <h3 className="font-semibold text-base mb-2">Needs Update</h3>
              <p className="text-xs text-muted-foreground mb-3">
                Some information couldn't be verified. Please review and update your details.
              </p>
              <Button
                onClick={() => {
                  toast.info("Update form will open here");
                  // In real app: navigate("/verify/update");
                }}
                className="w-full h-10 text-sm"
              >
                Update & Re-submit
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};


export default Verify;

