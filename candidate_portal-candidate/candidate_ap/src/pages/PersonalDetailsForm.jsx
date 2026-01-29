import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ArrowLeft, User, Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { verificationAPI } from "@/features/verification/store/api/verificationAPI.js";

const PersonalDetailsForm = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hasExistingData, setHasExistingData] = useState(false);
  const [verificationId, setVerificationId] = useState(null);
  const [candidateId, setCandidateId] = useState(null);

  const [formData, setFormData] = useState({
    bloodgroup: "",
    maritalstatus: "",
    religion: "",
    fathername: "",
    mothername: "",
    skills: "",
    interests: "",
    emergency_contact_name1: "",
    emergency_number1: "",
    emergency_relation1: "",
    emergency_contact_name2: "",
    emergency_number2: "",
    emergency_relation2: "",
    dateOfBirth: ""
  });

  const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
  const religions = ["Hindu", "Muslim", "Christian", "Sikh", "Buddhist", "Jain", "Other"];

  // Fetch existing personal details on mount
  useEffect(() => {
    const fetchExistingData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await verificationAPI.getMyDetails();

        if (!response || !response.verificationId || !response.candidateId) {
          throw new Error("Could not retrieve verification information.");
        }

        const personalDetails = response?.personalDetails?.[0];
        const emergencyContacts = response?.emergencyContacts || [];

        setVerificationId(response.verificationId);
        setCandidateId(response.candidateId);

        if (personalDetails) {
          const detailsJson = personalDetails.personalDetailsJson
            ? (typeof personalDetails.personalDetailsJson === 'string'
              ? JSON.parse(personalDetails.personalDetailsJson)
              : personalDetails.personalDetailsJson)
            : {};

          setFormData({
            bloodgroup: detailsJson.bloodgroup || "",
            maritalstatus: detailsJson.maritalstatus || "",
            religion: detailsJson.religion || "",
            fathername: detailsJson.fathername || "",
            mothername: detailsJson.mothername || "",
            skills: detailsJson.skills || "",
            interests: detailsJson.interests || "",
            emergency_contact_name1: emergencyContacts[0]?.contactName || "",
            emergency_number1: emergencyContacts[0]?.phoneNumber || "",
            emergency_relation1: emergencyContacts[0]?.relationship || "",
            emergency_contact_name2: emergencyContacts[1]?.contactName || "",
            emergency_number2: emergencyContacts[1]?.phoneNumber || "",
            emergency_relation2: emergencyContacts[1]?.relationship || "",
            dateOfBirth: detailsJson.dateOfBirth || ""
          });
          setHasExistingData(true);
        }
      } catch (error) {
        console.error("Failed to fetch existing personal details:", error);
        setError("Failed to load verification details. Please try refreshing the page.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchExistingData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate required fields
    const requiredFields = [
      'bloodgroup', 'maritalstatus', 'religion', 'fathername', 'mothername',
      'skills', 'interests', 'emergency_contact_name1', 'emergency_number1',
      'emergency_relation1', 'emergency_contact_name2', 'emergency_number2',
      'emergency_relation2', 'dateOfBirth'
    ];

    const missingFields = requiredFields.filter(field => !formData[field]);
    if (missingFields.length > 0) {
      toast.error(`Please fill all required fields`);
      return;
    }

    setIsSubmitting(true);

    try {
      if (!verificationId || !candidateId) {
        throw new Error("Missing verification information. Please refresh the page.");
      }

      // 1. Submit Personal Details
      const personalData = {
        candidateId: candidateId,
        personalDetailsJson: {
          bloodgroup: formData.bloodgroup,
          maritalstatus: formData.maritalstatus,
          religion: formData.religion,
          fathername: formData.fathername,
          mothername: formData.mothername,
          skills: formData.skills,
          interests: formData.interests,
          dateOfBirth: formData.dateOfBirth
        }
      };

      await verificationAPI.submitPersonalDetails(verificationId, personalData);

      // 2. Submit Emergency Contacts
      const contact1 = {
        candidateId: candidateId,
        contactName: formData.emergency_contact_name1,
        relationship: formData.emergency_relation1,
        phoneNumber: formData.emergency_number1
      };

      const contact2 = {
        candidateId: candidateId,
        contactName: formData.emergency_contact_name2,
        relationship: formData.emergency_relation2,
        phoneNumber: formData.emergency_number2
      };

      await Promise.all([
        verificationAPI.addEmergencyContact(verificationId, contact1),
        verificationAPI.addEmergencyContact(verificationId, contact2)
      ]);

      toast.success("Personal details submitted successfully!");

      // Navigate back to portal
      setTimeout(() => {
        navigate("/verify/fill-details");
      }, 1000);
    } catch (error) {
      console.error("Submission failed:", error);
      toast.error(error.message || "Submission failed. Please try again.");
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-destructive/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              Error Loading Data
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button onClick={() => window.location.reload()} className="w-full">
              Retry
            </Button>
            <Button variant="outline" onClick={() => navigate("/verify/fill-details")} className="w-full">
              Go Back
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="w-full px-3 md:px-4 py-4 md:py-5">
        {/* Header */}
        <div className="flex items-center gap-2 mb-3">
          <Button variant="ghost" size="sm" onClick={() => navigate("/verify/fill-details")} className="h-7 w-7 p-0">
            <ArrowLeft className="h-3.5 w-3.5" />
          </Button>
          <div>
            <h1 className="text-base md:text-lg font-semibold">Enter your Details</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Please provide the additional details required.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <Card className="border">
            <CardHeader className="p-3 pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">
                <User className="h-4 w-4 text-primary" />
                Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 p-3 pt-2">
              {/* Blood Group */}
              <div className="space-y-1.5">
                <Label htmlFor="bloodgroup" className="text-xs">Blood Group *</Label>
                <Select value={formData.bloodgroup} onValueChange={(value) => setFormData({ ...formData, bloodgroup: value })}>
                  <SelectTrigger id="bloodgroup" className="bg-muted/50 h-9 text-xs placeholder:text-[11px]">
                    <SelectValue placeholder="Select blood group" />
                  </SelectTrigger>
                  <SelectContent>
                    {bloodGroups.map((bg) => (
                      <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Marital Status */}
              <div className="space-y-1.5">
                <Label className="text-xs">Marital Status *</Label>
                <RadioGroup
                  value={formData.maritalstatus}
                  onValueChange={(value) => setFormData({ ...formData, maritalstatus: value })}
                  className="flex gap-4"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Yes" id="married-yes" />
                    <Label htmlFor="married-yes" className="cursor-pointer">Yes</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="No" id="married-no" />
                    <Label htmlFor="married-no" className="cursor-pointer">No</Label>
                  </div>
                </RadioGroup>
              </div>

              {/* Religion */}
              <div className="space-y-1.5">
                <Label htmlFor="religion" className="text-xs">Religion *</Label>
                <Select value={formData.religion} onValueChange={(value) => setFormData({ ...formData, religion: value })}>
                  <SelectTrigger id="religion" className="bg-muted/50 h-9 text-xs placeholder:text-[11px]">
                    <SelectValue placeholder="Select religion" />
                  </SelectTrigger>
                  <SelectContent>
                    {religions.map((rel) => (
                      <SelectItem key={rel} value={rel}>{rel}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Family Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="fathername" className="text-xs">Father's Name *</Label>
                  <Input
                    id="fathername"
                    value={formData.fathername}
                    onChange={(e) => setFormData({ ...formData, fathername: e.target.value })}
                    placeholder="Enter father's name"
                    className="bg-muted/50 h-9 text-xs placeholder:text-[11px]"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="mothername" className="text-xs">Mother's Name *</Label>
                  <Input
                    id="mothername"
                    value={formData.mothername}
                    onChange={(e) => setFormData({ ...formData, mothername: e.target.value })}
                    placeholder="Enter mother's name"
                    className="bg-muted/50 h-9 text-xs placeholder:text-[11px]"
                  />
                </div>
              </div>

              {/* Skills and Interests */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="skills" className="text-xs">Skills *</Label>
                  <Input
                    id="skills"
                    value={formData.skills}
                    onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                    placeholder="e.g., React, Node.js, Python"
                    className="bg-muted/50 h-9 text-xs placeholder:text-[11px]"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="interests" className="text-xs">Interests *</Label>
                  <Input
                    id="interests"
                    value={formData.interests}
                    onChange={(e) => setFormData({ ...formData, interests: e.target.value })}
                    placeholder="e.g., Web Development, Reading"
                    className="bg-muted/50 h-9 text-xs placeholder:text-[11px]"
                  />
                </div>
              </div>

              {/* Date of Birth */}
              <div className="space-y-1.5">
                <Label htmlFor="dateOfBirth" className="text-xs">Date of Birth *</Label>
                <Input
                  id="dateOfBirth"
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                  className="bg-muted/50 h-9 text-xs placeholder:text-[11px]"
                  max={new Date().toISOString().split('T')[0]}
                />
              </div>
            </CardContent>
          </Card>

          {/* Emergency Contacts */}
          <Card className="border mt-3">
            <CardHeader className="p-3 pb-2">
              <CardTitle className="text-sm">Emergency Contacts</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 p-3 pt-2">
              {/* Contact 1 */}
              <div className="space-y-1.5">
                <h3 className="font-semibold text-xs">Contact Info 1 *</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="emergency_contact_name1" className="text-xs">Name</Label>
                    <Input
                      id="emergency_contact_name1"
                      value={formData.emergency_contact_name1}
                      onChange={(e) => setFormData({ ...formData, emergency_contact_name1: e.target.value })}
                      placeholder="Contact name"
                      className="bg-muted/50 h-9 text-xs placeholder:text-[11px]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="emergency_number1" className="text-xs">Phone Number</Label>
                    <Input
                      id="emergency_number1"
                      value={formData.emergency_number1}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '');
                        if (value.length <= 10) {
                          setFormData({ ...formData, emergency_number1: value });
                        }
                      }}
                      placeholder="9876543210"
                      maxLength={10}
                      className="bg-muted/50 h-9 text-xs placeholder:text-[11px]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="emergency_relation1" className="text-xs">Relation</Label>
                    <Input
                      id="emergency_relation1"
                      value={formData.emergency_relation1}
                      onChange={(e) => setFormData({ ...formData, emergency_relation1: e.target.value })}
                      placeholder="e.g., Father, Mother"
                      className="bg-muted/50 h-9 text-xs placeholder:text-[11px]"
                    />
                  </div>
                </div>
              </div>

              {/* Contact 2 */}
              <div className="space-y-1.5 pt-2 border-t">
                <h3 className="font-semibold text-xs">Contact Info 2 *</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="emergency_contact_name2" className="text-xs">Name</Label>
                    <Input
                      id="emergency_contact_name2"
                      value={formData.emergency_contact_name2}
                      onChange={(e) => setFormData({ ...formData, emergency_contact_name2: e.target.value })}
                      placeholder="Contact name"
                      className="bg-muted/50 h-9 text-xs placeholder:text-[11px]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="emergency_number2" className="text-xs">Phone Number</Label>
                    <Input
                      id="emergency_number2"
                      value={formData.emergency_number2}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '');
                        if (value.length <= 10) {
                          setFormData({ ...formData, emergency_number2: value });
                        }
                      }}
                      placeholder="9876543210"
                      maxLength={10}
                      className="bg-muted/50 h-9 text-xs placeholder:text-[11px]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="emergency_relation2" className="text-xs">Relation</Label>
                    <Input
                      id="emergency_relation2"
                      value={formData.emergency_relation2}
                      onChange={(e) => setFormData({ ...formData, emergency_relation2: e.target.value })}
                      placeholder="e.g., Spouse, Sibling"
                      className="bg-muted/50 h-9 text-xs placeholder:text-[11px]"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex gap-2 mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate("/verify/fill-details")}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 h-9 text-xs"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                  Submitting...
                </>
              ) : (
                "Submit Details"
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PersonalDetailsForm;




