import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Shield, Image as ImageIcon, CheckCircle, Clock, XCircle, Upload } from "lucide-react";
import { verificationAPI } from "@/features/verification/store/api/verificationAPI.js";

const ViewCriminalDetails = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [criminalData, setCriminalData] = useState({
    checked: "no",
    submissionStatus: 0,
    verificationStatus: 0,
    verification_photo: null
  });

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const [verificationData, documentsData] = await Promise.all([
          verificationAPI.getMyVerification(),
          verificationAPI.getDocuments()
        ]);

        // Check if applied for criminal verification
        const pvcApplied = verificationData?.verificationStatusDetails?.pvc === 1;

        // Check submission/verification status from docs or verification status
        // Find criminal document
        const documents = documentsData.documents || [];
        const criminalDoc = documents.find(doc =>
          doc.documentCategory?.toLowerCase() === 'criminal' ||
          doc.documentType?.toLowerCase().includes('police')
        );

        const isVerified = criminalDoc?.status === 'verified';
        const isSubmitted = !!criminalDoc;

        setCriminalData({
          checked: pvcApplied ? "yes" : "no",
          submissionStatus: isSubmitted ? 1 : 0,
          verificationStatus: isVerified ? 1 : 0,
          verification_photo: criminalDoc?.documentUrl || criminalDoc?.url || null
        });

      } catch (error) {
        console.error("Failed to fetch criminal details:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, []);

  const getStatusBadge = () => {
    if (criminalData.checked === "no") {
      return {
        color: "red",
        iconColor: "text-red-600",
        icon: XCircle,
        text: "You haven't applied for Criminal Verification",
        border: "border-red-500/30",
        bg: "bg-red-500/5"
      };
    }

    if (criminalData.checked === "yes" && criminalData.submissionStatus === 1 && criminalData.verificationStatus === 0) {
      return {
        color: "blue",
        iconColor: "text-blue-600",
        icon: Clock,
        text: "Verification Under Process",
        border: "border-blue-500/30",
        bg: "bg-blue-500/5"
      };
    }

    if (criminalData.verificationStatus === 1) {
      return {
        color: "green",
        iconColor: "text-green-600",
        icon: CheckCircle,
        text: "Verification Done",
        border: "border-green-500/30",
        bg: "bg-green-500/5"
      };
    }

    return {
      color: "red",
      iconColor: "text-red-600",
      icon: XCircle,
      text: "Verification Failed",
      border: "border-red-500/30",
      bg: "bg-red-500/5"
    };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
          <p className="text-xs text-muted-foreground">Loading details...</p>
        </div>
      </div>
    );
  }

  const status = getStatusBadge();
  const StatusIcon = status.icon;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 md:px-6 lg:px-8 py-4 md:py-6">
        {/* Header */}
        <div className="flex items-center gap-2 mb-4">
          <Button variant="ghost" size="sm" onClick={() => navigate("/verify")} className="h-8 w-8 p-0">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-lg md:text-xl font-semibold">Criminal Verification Details</h1>
            <p className="text-xs text-muted-foreground">View your criminal verification status</p>
          </div>
        </div>

        <Card className="border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Police Verification Certificate (PVC)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Guidance Text */}
            <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 md:p-4 mb-4">
              <h3 className="text-sm font-semibold text-blue-800 mb-2 flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Accepted Documents
              </h3>
              <ul className="text-xs text-blue-700 space-y-1.5 list-disc list-inside">
                <li>Police Verification Certificate (PVC) issued by Local Police Station</li>
                <li>Police Clearance Certificate issued by Passport Seva Kendra</li>
                <li>Character Certificate from Police Authority</li>
              </ul>
            </div>

            {/* Status Badge */}
            <div className={`p-4 rounded-lg border-2 ${status.border} ${status.bg}`}>
              <div className="flex items-center gap-3">
                <StatusIcon className={`h-6 w-6 ${status.iconColor}`} />
                <div>
                  <Badge
                    variant="outline"
                    className={`text-sm ${status.color === "red" ? "border-red-500/30 bg-red-500/10 text-red-700" :
                      status.color === "blue" ? "border-blue-500/30 bg-blue-500/10 text-blue-700" :
                        "border-green-500/30 bg-green-500/10 text-green-700"
                      }`}
                  >
                    {status.text}
                  </Badge>
                </div>
              </div>
            </div>

            {/* Certificate Photo - Only shown if uploaded or verified */}
            {(criminalData.submissionStatus === 1 || criminalData.verificationStatus === 1) && criminalData.verification_photo && (
              <div className="space-y-2">
                <h3 className="font-semibold text-sm">Certificate Photo</h3>
                <div className="border rounded-lg p-2 bg-muted/20">
                  <img
                    src={criminalData.verification_photo}
                    alt="Criminal Verification Certificate"
                    className="w-full max-w-md rounded-lg"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "https://placehold.co/400x300?text=Document+Preview";
                    }}
                  />
                  <div className="mt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(criminalData.verification_photo, '_blank')}
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      Open Full Document
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {criminalData.checked === "no" && (
              <div className="p-4 bg-muted/30 rounded-lg space-y-3">
                <p className="text-sm text-muted-foreground">
                  You have not applied for Criminal Verification (PVC). If you need this verification, please contact support or upload your Police Verification Certificate.
                </p>
                <Button
                  onClick={() => navigate("/verify/fill-details/upload")}
                  className="w-full sm:w-auto h-9 text-xs"
                >
                  <Upload className="h-3.5 w-3.5 mr-2" />
                  Upload Certificate
                </Button>
              </div>
            )}

            {/* Also show upload button if submitted but not verified (in case they want to re-upload or add more docs) */}
            {(criminalData.checked === "yes" || criminalData.submissionStatus === 1) && criminalData.verificationStatus !== 1 && (
              <div className="flex justify-end mt-4">
                <Button
                  variant="outline"
                  onClick={() => navigate("/verify/fill-details/upload")}
                  className="h-9 text-xs"
                >
                  <Upload className="h-3.5 w-3.5 mr-2" />
                  Upload/Update Certificate
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ViewCriminalDetails;

