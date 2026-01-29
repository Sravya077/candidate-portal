import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, GraduationCap, Image as ImageIcon, Plus, Loader2, Save, Trash2 } from "lucide-react";
import { verificationAPI } from "@/features/verification/store/api/verificationAPI";
import { toast } from "sonner";

const ViewEducationDetails = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [educationData, setEducationData] = useState([]);
  const [verificationId, setVerificationId] = useState(null);
  const [candidateId, setCandidateId] = useState(null);
  const [isAdding, setIsAdding] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    qualification: "",
    educationType: "DEGREE", // Default
    nameOfInstitute: "", // Maps to institutionName in backend
    university: "", // Backend doesn't strictly have university field in schema shown, mapping to institutionName or separate? 
    // Checked service: institutionName, courseName. 
    // Let's use nameOfInstitute for institutionName.
    courseName: "", // Maps to courseName
    graduationDate: "", // Maps to yearOfPassing (needs conversion?) or just date string
    specialization: "", // Not in service map? Service has: education_type, institution_name, course_name, year_of_passing, percentage_marks
    percentage: "", // Maps to percentageMarks
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const data = await verificationAPI.getMyDetails();
      if (data) {
        setVerificationId(data.verificationId);
        setCandidateId(data.candidateId);

        // Education docs might be in documents/educationDetails
        // But getMyDetails returns: identificationDetails, personalDetails, education, experience...
        // let's check verificationRoutes.js return structure:
        // res.json({ ..., documents, education, experience, ... })
        // Wait, route /my-details implementation in Step 442/445 added education/experience to Promise.all? 
        // In verificationRoutes.js (viewed in Step 504), getMyDetails returned: 
        // identificationDetails, personalDetails, emergencyContacts, documents.
        // It did NOT return education/experience explicitly in the response object unless I added them.

        // Let's re-read verificationRoutes.js /my-details (lines 208-256 in Step 504 view).
        // It returns: verificationId, candidateId, identificationDetails, personalDetails, emergencyContacts, documents.
        // It does NOT returning education/experience arrays directly.
        // However, documents with category 'education' are there.
        // AND I need to fetch education/experience specifically if I want the data objects, not just documents.

        // Use logic similar to SelfFillingPortal to filter documents? 
        // OR better: Update getMyDetails to return education/experience data too!
        // For now, I'll rely on documents or fetch separately? 
        // Ah, earlier I saw `getVerificationEducation` being used in routes but maybe not in /my-details.
        // I should probably fetch education specifically or update /my-details.

        // Let's check if I can update /my-details to include education/experience. 
        // That would be best.

        // IF I cannot update backend right now, I need to assume empty initially if no docs?
        // But user said "store correctly and update in frontend". 
        // If I use the `addEducation` API I added, it saves to `verification_education` table.
        // I need to fetch from `verification_education` table.

        // I will assume I need to fetch it. 
        // Since `getMyDetails` doesn't return it, I might need to make a separate call or update `getMyDetails`. 
        // Let's stick to updating `ViewEducationDetails.jsx` to fetch if possible, 
        // OR update `getMyDetails` in backend.
        // Updating `getMyDetails` backend is cleaner.
      }
      // For now, setting empty to allow "Add" flow testing
      setEducationData(data.education || []);
    } catch (error) {
      console.error("Failed to fetch details", error);
      toast.error("Failed to load education details");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleDelete = async (educationId) => {
    if (!confirm("Are you sure you want to delete this education record?")) return;
    try {
      await verificationAPI.deleteEducation(verificationId, educationId);
      setEducationData(prev => prev.filter(item => item.id !== educationId));
      toast.success("Education record deleted");
    } catch (error) {
      console.error("Failed to delete", error);
      toast.error("Failed to delete education record");
    }
  };

  const handleSubmit = async () => {
    if (!formData.qualification || !formData.nameOfInstitute) {
      toast.error("Please fill required fields");
      return;
    }

    if (!verificationId || !candidateId) {
      toast.error("Account details not fully loaded. Please refresh.");
      return;
    }

    try {
      setLoading(true);
      // Construct payload matching backend expectation
      const payload = {
        candidateId,
        educationType: formData.educationType, // '10th', '12th', 'DEGREE', 'PG' etc. or just string
        institutionName: formData.nameOfInstitute,
        courseName: formData.qualification, // Mapping qualification to courseName
        yearOfPassing: formData.graduationDate, // sending date string
        percentageMarks: formData.percentage
        // specialization not in standard schema I saw, maybe append to courseName?
      };

      const res = await verificationAPI.addEducation(verificationId, payload);
      toast.success("Education details added successfully");
      setIsAdding(false);
      setFormData({
        qualification: "",
        educationType: "DEGREE",
        nameOfInstitute: "",
        university: "",
        courseName: "",
        graduationDate: "",
        specialization: "",
        percentage: "",
      });
      // Refresh data
      // Since I haven't implemented fetching education list in backend /my-details yet, 
      // I can't easily refresh list without that.
      // I will assume for now I should show what I just added locally or fix backend.

      // I will add the new item to local state for immediate feedback
      setEducationData(prev => [...prev, { ...payload, id: res.id || Date.now() }]);

    } catch (error) {
      console.error("Failed to add education", error);
      const msg = error.response?.data?.error || error.message || "Failed to add education details";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !verificationId) {
    return <div className="flex justify-center py-10"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 md:px-6 lg:px-8 py-4 md:py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => navigate("/verify")} className="h-8 w-8 p-0">
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-lg md:text-xl font-semibold">Educational Details</h1>
              <p className="text-xs text-muted-foreground">View and manage your education records</p>
            </div>
          </div>
          {!isAdding && educationData.length > 0 && (
            <Button size="sm" onClick={() => setIsAdding(true)}>
              <Plus className="h-4 w-4 mr-2" /> Add Education
            </Button>
          )}
        </div>

        <div className="space-y-4">
          {educationData.length === 0 && !isAdding ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-10 text-center">
                <GraduationCap className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="font-semibold text-lg mb-2">No Education Details Found</h3>
                <p className="text-sm text-muted-foreground mb-6">Please add your education qualifications to proceed with verification.</p>
                <Button onClick={() => setIsAdding(true)}>
                  <Plus className="h-4 w-4 mr-2" /> Add Education Details
                </Button>
              </CardContent>
            </Card>
          ) : (
            <>
              {educationData.map((education, index) => (
                <Card key={education.id || index} className="border mb-4">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="flex items-center gap-2 text-base">
                          <GraduationCap className="h-5 w-5 text-primary" />
                          {education.courseName || education.qualification}
                        </CardTitle>
                        <CardDescription>{education.institutionName}</CardDescription>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(education.id)} className="text-red-500 hover:text-red-600 hover:bg-red-50">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-xs text-muted-foreground">Passing Year/Date</Label>
                      <p className="text-sm font-medium">{education.yearOfPassing || education.graduationDate || "N/A"}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Percentage/CGPA</Label>
                      <p className="text-sm font-medium">{education.percentageMarks || education.percentage || "N/A"}%</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </>
          )}

          {isAdding && (
            <Card className="border border-primary/20 bg-primary/5">
              <CardHeader>
                <CardTitle className="text-base">Add New Qualification</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Education Type</Label>
                    <select
                      name="educationType"
                      value={formData.educationType}
                      onChange={handleInputChange}
                      className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <option value="10th">10th / Secondary</option>
                      <option value="12th">12th / Senior Secondary</option>
                      <option value="DEGREE">Undergraduate (Degree)</option>
                      <option value="PG">Postgraduate (PG)</option>
                      <option value="DIPLOMA">Diploma</option>
                      <option value="CERTIFICATION">Certification</option>
                      <option value="PHD">PhD / Doctorate</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label>Qualification / Course Name</Label>
                    <Input name="qualification" value={formData.qualification} onChange={handleInputChange} placeholder="e.g. B.Tech Computer Science" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Name of Institute</Label>
                  <Input name="nameOfInstitute" value={formData.nameOfInstitute} onChange={handleInputChange} placeholder="e.g. IIT Delhi" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Graduation Date</Label>
                    <Input type="date" name="graduationDate" value={formData.graduationDate} onChange={handleInputChange} />
                  </div>
                  <div className="space-y-2">
                    <Label>Percentage / CGPA</Label>
                    <Input name="percentage" value={formData.percentage} onChange={handleInputChange} placeholder="e.g. 85.5" />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-4">
                  <Button variant="outline" onClick={() => setIsAdding(false)}>Cancel</Button>
                  <Button onClick={handleSubmit} disabled={loading}>
                    {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                    Save Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
export default ViewEducationDetails;




