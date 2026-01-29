import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Briefcase, Plus, Loader2, Save, Trash2 } from "lucide-react";
import { verificationAPI } from "@/features/verification/store/api/verificationAPI";
import { toast } from "sonner";

const ViewExperienceDetails = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [experienceData, setExperienceData] = useState([]);
  const [verificationId, setVerificationId] = useState(null);
  const [candidateId, setCandidateId] = useState(null);
  const [isAdding, setIsAdding] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    experienceType: "FULL_TIME",
    companyName: "",
    jobTitle: "", // maps to designation
    startDate: "", // date_of_joining
    endDate: "", // date_of_exit
    salary: "",
    // companyAddress, reasonForLeaving etc not in minimal schema but useful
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
        // Similar to education, assuming empty initial state until backend query is updated or data added locally
        setExperienceData(data.experience || []);
      }
    } catch (error) {
      console.error("Failed to fetch details", error);
      toast.error("Failed to load experience details");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleDelete = async (experienceId) => {
    if (!confirm("Are you sure you want to delete this experience record?")) return;
    try {
      await verificationAPI.deleteExperience(verificationId, experienceId);
      setExperienceData(prev => prev.filter(item => item.id !== experienceId));
      toast.success("Experience record deleted");
    } catch (error) {
      console.error("Failed to delete", error);
      toast.error("Failed to delete experience record");
    }
  };

  const handleSubmit = async () => {
    if (!formData.companyName || !formData.jobTitle) {
      toast.error("Please fill required fields");
      return;
    }

    try {
      setLoading(true);
      const payload = {
        candidateId,
        experienceType: formData.experienceType,
        companyName: formData.companyName,
        jobTitle: formData.jobTitle,
        startDate: formData.startDate,
        endDate: formData.endDate,
        salary: formData.salary
      };

      const res = await verificationAPI.addExperience(verificationId, payload);

      toast.success("Experience details added successfully");
      setIsAdding(false);
      setFormData({
        experienceType: "FULL_TIME",
        companyName: "",
        jobTitle: "",
        startDate: "",
        endDate: "",
        salary: "",
      });

      const newId = res?.id || Date.now();

      setExperienceData(prev => [...prev, { ...payload, id: newId }]);

    } catch (error) {
      console.error("Failed to add experience", error);
      toast.error("Failed to add experience details");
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
              <h1 className="text-lg md:text-xl font-semibold">Experience Details</h1>
              <p className="text-xs text-muted-foreground">View and manage your employment history</p>
            </div>
          </div>
          {!isAdding && experienceData.length > 0 && (
            <Button size="sm" onClick={() => setIsAdding(true)}>
              <Plus className="h-4 w-4 mr-2" /> Add Experience
            </Button>
          )}
        </div>

        <div className="space-y-4">
          {experienceData.length === 0 && !isAdding ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-10 text-center">
                <Briefcase className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="font-semibold text-lg mb-2">No Experience Found</h3>
                <p className="text-sm text-muted-foreground mb-6">FRESHER? You can skip this or add internships.</p>
                <Button onClick={() => setIsAdding(true)}>
                  <Plus className="h-4 w-4 mr-2" /> Add Experience
                </Button>
              </CardContent>
            </Card>
          ) : (
            <>
              {experienceData.map((exp, index) => (
                <Card key={exp.id || index} className="border mb-4">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="flex items-center gap-2 text-base">
                          <Briefcase className="h-5 w-5 text-primary" />
                          {exp.companyName}
                        </CardTitle>
                        <CardDescription>{exp.jobTitle}</CardDescription>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(exp.id)} className="text-red-500 hover:text-red-600 hover:bg-red-50">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-xs text-muted-foreground">Duration</Label>
                      <p className="text-sm font-medium">
                        {exp.startDate ? new Date(exp.startDate).toLocaleDateString() : 'N/A'} - {exp.endDate ? new Date(exp.endDate).toLocaleDateString() : 'Present'}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </>
          )}

          {isAdding && (
            <Card className="border border-primary/20 bg-primary/5">
              <CardHeader>
                <CardTitle className="text-base">Add Experience</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Company Name</Label>
                  <Input name="companyName" value={formData.companyName} onChange={handleInputChange} placeholder="e.g. Google" />
                </div>
                <div className="space-y-2">
                  <Label>Job Title / Designation</Label>
                  <Input name="jobTitle" value={formData.jobTitle} onChange={handleInputChange} placeholder="e.g. Software Engineer" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Start Date</Label>
                    <Input type="date" name="startDate" value={formData.startDate} onChange={handleInputChange} />
                  </div>
                  <div className="space-y-2">
                    <Label>End Date (Leave empty if current)</Label>
                    <Input type="date" name="endDate" value={formData.endDate} onChange={handleInputChange} />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Salary (CTC)</Label>
                      <Input name="salary" value={formData.salary} onChange={handleInputChange} placeholder="e.g. 10,00,000" />
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-4">
                  <Button variant="outline" onClick={() => setIsAdding(false)}>Cancel</Button>
                  <Button onClick={handleSubmit}>
                    <Save className="h-4 w-4 mr-2" /> Save Details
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

export default ViewExperienceDetails;




