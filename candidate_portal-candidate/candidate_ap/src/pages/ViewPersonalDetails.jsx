import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, User, Loader2 } from "lucide-react";
import { verificationAPI } from "@/features/verification/store/api/verificationAPI.js";

const ViewPersonalDetails = () => {
  const navigate = useNavigate();
  const [personalData, setPersonalData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const response = await verificationAPI.getMyDetails();
        const details = response?.personalDetails?.[0];

        if (details) {
          const detailsJson = details.personalDetailsJson
            ? (typeof details.personalDetailsJson === 'string'
              ? JSON.parse(details.personalDetailsJson)
              : details.personalDetailsJson)
            : {};

          setPersonalData(detailsJson);
        }
      } catch (error) {
        console.error("Failed to fetch personal details:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!personalData) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground">No personal details found.</p>
        <Button onClick={() => navigate("/verify/fill-details")}>
          Fill Details Now
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 md:px-6 lg:px-8 py-4 md:py-6">
        {/* Header */}
        <div className="flex items-center gap-2 mb-4">
          <Button variant="ghost" size="sm" onClick={() => navigate("/verify/fill-details")} className="h-8 w-8 p-0">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-lg md:text-xl font-semibold">Personal Details</h1>
            <p className="text-xs text-muted-foreground">View your submitted personal information</p>
          </div>
        </div>

        <Card className="border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5 text-primary" />
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Name Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium">Father's Name</Label>
                <Input value={personalData.fathername || ""} readOnly className="bg-muted/50" />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium">Mother's Name</Label>
                <Input value={personalData.mothername || ""} readOnly className="bg-muted/50" />
              </div>
            </div>

            {/* Skills and Interests */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium">Skills</Label>
                <Input value={personalData.skills || ""} readOnly className="bg-muted/50" />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium">Interests</Label>
                <Input value={personalData.interests || ""} readOnly className="bg-muted/50" />
              </div>
            </div>

            {/* Date of Birth */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium">Date of Birth</Label>
                <Input value={personalData.dateOfBirth || ""} readOnly className="bg-muted/50" />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium">Blood Group</Label>
                <Input value={personalData.bloodgroup || ""} readOnly className="bg-muted/50" />
              </div>
            </div>

            {/* Marital Status and Religion */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium">Marital Status</Label>
                <Input value={personalData.maritalstatus || ""} readOnly className="bg-muted/50" />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium">Religion</Label>
                <Input value={personalData.religion || ""} readOnly className="bg-muted/50" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ViewPersonalDetails;




