import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ArrowLeft, CreditCard, IdCard, FileText, Upload, CheckCircle, Clock, AlertCircle, ArrowRight, LifeBuoy } from "lucide-react";
import { verificationAPI } from "@/features/verification/store/api/verificationAPI.js";

const SelfFillingPortal = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [appliedForVerification, setAppliedForVerification] = useState(false);

  // Mock status - In real app, these would come from API
  const [portalStatus, setPortalStatus] = useState({
    panStatus: 0, // 0 = not submitted, 1 = submitted
    aadharStatus: 0,
    generalDetailsStatus: 0,
    filesUploaded: 0, // count of uploaded files
    hasPhoto: false,
    hasEducation: false,
    hasExperience: false,
    allDocumentsUploaded: false
  });

  const portalSections = [
    {
      key: "pan",
      title: "PAN",
      description: "Enter your PAN card number only",
      icon: CreditCard,
      status: portalStatus.panStatus,
      route: portalStatus.panStatus >= 1 ? "/verify/fill-details/pan" : "/verify/fill-details/pan", // PAN page handles view state
      statusText: portalStatus.panStatus === 2 ? "Verified" : portalStatus.panStatus === 1 ? "Submitted" : "Submission Pending"
    },
    {
      key: "aadhar",
      title: "Aadhaar",
      description: "Enter your Aadhaar card number only",
      icon: IdCard,
      status: portalStatus.aadharStatus,
      route: portalStatus.aadharStatus >= 1 ? "/verify/fill-details/aadhar" : "/verify/fill-details/aadhar", // Aadhaar page handles view state
      statusText: portalStatus.aadharStatus === 2 ? "Verified" : portalStatus.aadharStatus === 1 ? "Submitted" : "Submission Pending"
    },
    {
      key: "personal",
      title: "Personal Details",
      description: "Enter personal details and emergency contacts",
      icon: FileText,
      status: portalStatus.generalDetailsStatus,
      route: portalStatus.generalDetailsStatus >= 1 ? "/verify/view/personal" : "/verify/fill-details/personal",
      statusText: portalStatus.generalDetailsStatus === 1 ? "Submitted" : "Submission Pending"
    },
    {
      key: "upload",
      title: "Upload Files",
      description: "Select file type and upload multiple files",
      icon: Upload,
      status: portalStatus.allDocumentsUploaded ? 2 : portalStatus.filesUploaded > 0 ? 1 : 0,
      route: "/verify/fill-details/upload",
      statusText: portalStatus.allDocumentsUploaded
        ? "All Documents Uploaded"
        : portalStatus.filesUploaded > 0
          ? `${portalStatus.filesUploaded} Files Uploaded`
          : "No Files Uploaded"
    }
  ];

  const getSectionStatus = (section) => {
    if (section.status >= 1) {
      return {
        border: section.status === 2 ? "border-green-500/30" : "border-green-400/30",
        bg: section.status === 2 ? "bg-green-500/5" : "bg-green-400/5",
        icon: section.status === 2 ? CheckCircle : CheckCircle,
        iconColor: section.status === 2 ? "text-green-600" : "text-green-500",
        showLink: true // Allow viewing even when submitted
      };
    }
    return {
      border: "border-green-300/30",
      bg: "bg-green-300/5",
      icon: Clock,
      iconColor: "text-green-500",
      showLink: true
    };
  };

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        // Fetch verification record and detailed data in parallel
        const [verificationData, details] = await Promise.all([
          verificationAPI.getMyVerification(),
          verificationAPI.getMyDetails()
        ]);

        setAppliedForVerification(!!verificationData.appliedForVerification);

        if (details) {
          const idDetails = details.identificationDetails || [];
          const panDetails = idDetails.find(d => d.identificationType?.toUpperCase() === "PAN");
          const aadhaarDetails = idDetails.find(d => d.identificationType?.toUpperCase() === "AADHAAR");

          const personalDetails = details?.personalDetails?.[0];
          const documents = details?.documents || [];

          // More flexible document checking
          const hasPhoto = documents.some(doc =>
            ["identification", "photo"].includes(doc.documentCategory?.toLowerCase()) ||
            doc.documentType?.toLowerCase().includes("photo")
          );
          const hasEducation = documents.some(doc =>
            doc.documentCategory?.toLowerCase() === "education" ||
            doc.documentType?.toLowerCase().includes("degree") ||
            doc.documentType?.toLowerCase().includes("marksheet")
          );
          const hasExperience = documents.some(doc =>
            doc.documentCategory?.toLowerCase() === "experience" ||
            doc.documentType?.toLowerCase().includes("experience")
          );

          setPortalStatus({
            panStatus: panDetails ? 1 : 0,
            aadharStatus: aadhaarDetails ? 1 : 0,
            generalDetailsStatus: personalDetails ? 1 : 0,
            filesUploaded: documents.length,
            hasPhoto,
            hasEducation,
            hasExperience,
            allDocumentsUploaded: hasPhoto && hasEducation && hasExperience,
            completedCount: (panDetails ? 1 : 0) + (aadhaarDetails ? 1 : 0) + (personalDetails ? 1 : 0) + (documents.length > 0 ? 1 : 0)
          });
        }
      } catch (err) {
        console.error("Failed to load verification portal data:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStatus();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center text-xs text-muted-foreground">
        Loading your verification portal...
      </div>
    );
  }

  // REMOVED: Blocker check for appliedForVerification
  /*
  if (!appliedForVerification) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center px-4">
        <Card className="max-w-md w-full border">
          <CardContent className="p-6 flex flex-col items-center text-center space-y-3">
            <AlertCircle className="h-8 w-8 text-yellow-600 mb-1" />
            <h2 className="text-base font-semibold">Apply for Verification First</h2>
            <p className="text-xs text-muted-foreground">
              To access the Self-Filling Portal (eKYC), please first apply for verification and choose your verification items.
            </p>
            <Button
              className="mt-2 h-9 text-xs"
              onClick={() => navigate("/verify/payment")}
            >
              Go to Apply for Verification
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }
  */

  return (
    <div className="min-h-screen bg-white">
      {/* Match dashboard layout: full width with responsive horizontal padding */}
      <div className="w-full md:px-6 lg:px-8 xl:px-12 px-4 py-4 md:py-5">
        <TooltipProvider>
          {/* Header */}
          <div className="flex items-center justify-between mb-3 md:mb-4">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => navigate("/verify")} className="h-7 w-7 p-0">
                <ArrowLeft className="h-3.5 w-3.5" />
              </Button>
              <div>
                <h1 className="text-base md:text-lg font-semibold">Self-Filling Portal (eKYC)</h1>
                <p className="text-xs text-muted-foreground mt-0.5">Submit your verification documents and details</p>
              </div>
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  className="inline-flex items-center gap-1 rounded-full border border-muted-foreground/30 px-2.5 py-1 text-[11px] text-muted-foreground hover:bg-muted/60"
                  aria-label="Support information"
                >
                  <LifeBuoy className="h-3.5 w-3.5" />
                  <span className="font-medium">Support</span>
                </button>
              </TooltipTrigger>
              <TooltipContent className="max-w-xs text-xs leading-relaxed">
                <p className="font-semibold mb-1">Complete Support</p>
                <p className="mb-2">
                  Our team is available to help you with PAN, Aadhaar, documents and any verification questions.
                </p>
                <div className="flex flex-wrap items-center gap-1 text-[11px] text-muted-foreground">
                  <span>📧 Email & SMS updates</span>
                  <span>•</span>
                  <span>💬 WhatsApp: +91 9606021147</span>
                </div>
              </TooltipContent>
            </Tooltip>
          </div>
        </TooltipProvider>

        {/* Info Card */}
        <Card className="border-2 border-primary/20 bg-primary/5 mb-3">
          <CardContent className="p-3">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-xs mb-1">Important Instructions</h3>
                <ul className="text-xs text-muted-foreground space-y-0.5 list-disc list-inside">
                  <li>Complete all sections to speed up your verification process</li>
                  <li>PAN and Aadhaar sections collect only card numbers (no document upload)</li>
                  <li>General details section collects personal and emergency contact information</li>
                  <li>All supporting documents will be collected separately by our verification team</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Portal Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-3">
          {portalSections.map((section) => {
            const status = getSectionStatus(section);
            const StatusIcon = status.icon;

            return (
              <Card
                key={section.key}
                className={`border-2 ${status.border} ${status.bg} transition-all ${status.showLink ? "cursor-pointer hover:shadow-md" : ""
                  }`}
                onClick={() => status.showLink && navigate(section.route)}
              >
                <CardContent className="p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 flex-1">
                      <div className={`p-1.5 rounded-lg bg-background ${status.iconColor}`}>
                        <section.icon className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <h3 className="font-semibold text-xs">{section.title}</h3>
                          <Badge
                            variant="outline"
                            className={`text-[10px] h-4 px-1 ${section.status === 2
                              ? "bg-green-600 text-white border-green-600"
                              : section.status === 1
                                ? "bg-yellow-500/10 text-yellow-600 border-yellow-500/20"
                                : "bg-yellow-500/10 text-yellow-600 border-yellow-500/20"
                              }`}
                          >
                            {section.status === 2 ? "Verified" : section.status === 1 ? "Submitted" : "Submission Pending"}
                          </Badge>
                        </div>
                        <p className="text-[11px] text-muted-foreground">{section.description}</p>
                      </div>
                    </div>
                    {status.showLink && (
                      <Button variant="ghost" size="sm" className="h-7 text-[10px] px-2">
                        {section.status === 0 ? "Fill Now" : "View"}
                        <ArrowRight className="h-3 w-3 ml-0.5" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Progress Indicator */}
        <Card className="border mt-3">
          <CardContent className="p-3">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-xs">Completion Progress</h3>
              <span className="text-xs font-medium text-primary">
                {portalStatus.completedCount || 0} / 4 sections
              </span>
            </div>
            <div className="w-full bg-muted rounded-full h-1.5">
              <div
                className="bg-primary h-1.5 rounded-full transition-all"
                style={{
                  width: `${((portalStatus.completedCount || 0) / 4) * 100}%`
                }}
              />
            </div>
            <p className="text-xs text-muted-foreground mt-1.5 text-center">
              {portalStatus.completedCount || 0} of 4 major sections completed
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SelfFillingPortal;




