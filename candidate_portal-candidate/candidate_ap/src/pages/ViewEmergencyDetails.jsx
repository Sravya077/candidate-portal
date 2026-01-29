import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Phone, User, Plus, Loader2, Save, Trash2 } from "lucide-react";
import { verificationAPI } from "@/features/verification/store/api/verificationAPI";
import { toast } from "sonner";

const ViewEmergencyDetails = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [emergencyData, setEmergencyData] = useState([]);
  const [verificationId, setVerificationId] = useState(null);
  const [candidateId, setCandidateId] = useState(null);
  const [isAdding, setIsAdding] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    contactName: "",
    relationship: "", // maps to relation
    phoneNumber: "",
    email: "", // optional but good to have
    address: ""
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
        // Assuming empty initially
        setEmergencyData(data.emergencyContacts || []);
      }
    } catch (error) {
      console.error("Failed to fetch details", error);
      toast.error("Failed to load emergency details");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleDelete = async (contactId) => {
    if (!confirm("Are you sure you want to delete this contact?")) return;
    try {
      await verificationAPI.deleteEmergencyContact(verificationId, contactId);
      setEmergencyData(prev => prev.filter(item => item.id !== contactId));
      toast.success("Contact deleted");
    } catch (error) {
      console.error("Failed to delete", error);
      toast.error("Failed to delete contact");
    }
  };

  const handleSubmit = async () => {
    if (!formData.contactName || !formData.phoneNumber || !formData.relationship) {
      toast.error("Please fill required fields (Name, Phone, Relation)");
      return;
    }

    try {
      setLoading(true);
      const payload = {
        candidateId,
        contactName: formData.contactName,
        relationship: formData.relationship,
        phoneNumber: formData.phoneNumber,
        email: formData.email,
        address: formData.address
      };

      const res = await verificationAPI.addEmergencyContact(verificationId, payload);

      toast.success("Emergency contact added successfully");
      setIsAdding(false);
      setFormData({
        contactName: "",
        relationship: "",
        phoneNumber: "",
        email: "",
        address: ""
      });

      const newId = res?.id || Date.now();
      setEmergencyData(prev => [...prev, { ...payload, id: newId }]);

    } catch (error) {
      console.error("Failed to add emergency contact", error);
      toast.error("Failed to add emergency contact");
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
              <h1 className="text-lg md:text-xl font-semibold">Emergency Details</h1>
              <p className="text-xs text-muted-foreground">View and manage emergency contacts</p>
            </div>
          </div>
          {!isAdding && (
            <Button size="sm" onClick={() => setIsAdding(true)}>
              <Plus className="h-4 w-4 mr-2" /> Add Contact
            </Button>
          )}
        </div>

        <div className="space-y-4">
          {emergencyData.length === 0 && !isAdding ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-10 text-center">
                <Phone className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="font-semibold text-lg mb-2">No Emergency Contacts</h3>
                <p className="text-sm text-muted-foreground mb-6">Please add at least one emergency contact.</p>
                <Button onClick={() => setIsAdding(true)}>
                  <Plus className="h-4 w-4 mr-2" /> Add Contact
                </Button>
              </CardContent>
            </Card>
          ) : (
            <>
              {emergencyData.map((contact, index) => (
                <Card key={contact.id || index} className="border mb-4">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <User className="h-5 w-5 text-primary" />
                        <CardTitle className="text-base">{contact.contactName || contact.name}</CardTitle>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(contact.id)} className="text-red-500 hover:text-red-600 hover:bg-red-50">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-xs text-muted-foreground">Relation</Label>
                      <p className="text-sm font-medium">{contact.relationship || contact.relation}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Phone</Label>
                      <p className="text-sm font-medium">{contact.phoneNumber}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </>
          )}

          {isAdding && (
            <Card className="border border-primary/20 bg-primary/5">
              <CardHeader>
                <CardTitle className="text-base">Add Emergency Contact</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Contact Name</Label>
                    <Input name="contactName" value={formData.contactName} onChange={handleInputChange} placeholder="Name" />
                  </div>
                  <div className="space-y-2">
                    <Label>Relationship</Label>
                    <Input name="relationship" value={formData.relationship} onChange={handleInputChange} placeholder="e.g. Father, Spouse" />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Phone Number</Label>
                    <Input name="phoneNumber" value={formData.phoneNumber} onChange={handleInputChange} placeholder="+91..." />
                  </div>
                  <div className="space-y-2">
                    <Label>Email (Optional)</Label>
                    <Input name="email" value={formData.email} onChange={handleInputChange} placeholder="Email" />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <Button variant="outline" onClick={() => setIsAdding(false)}>Cancel</Button>
                  <Button onClick={handleSubmit}>
                    <Save className="h-4 w-4 mr-2" /> Save Contact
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

export default ViewEmergencyDetails;




