import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CreditCard, IdCard, User, Loader2, CheckCircle } from "lucide-react";
import { verificationAPI } from "@/features/verification/store/api/verificationAPI";
import { toast } from "sonner";

const ViewIdentificationDetails = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [identificationData, setIdentificationData] = useState({
    photo: null,
    aadhaar: null,
    pan: null
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const data = await verificationAPI.getMyDetails();

        // Extract PAN details
        const panDetail = data?.identificationDetails?.find(
          (detail) => detail.identificationType?.toUpperCase() === "PAN"
        );

        // Extract Aadhaar details
        const aadhaarDetail = data?.identificationDetails?.find(
          (detail) => detail.identificationType?.toUpperCase() === "AADHAAR"
        );

        // Extract Profile Photo from documents
        const documents = data?.documents || [];
        const photoDocument = documents.find(doc =>
          (doc.documentType?.toLowerCase().includes("photo") ||
            doc.documentType?.toLowerCase().includes("profile")) &&
          (doc.documentCategory === "identification" || doc.documentCategory === "Identification")
        );

        // Parse PAN Data
        let panResult = null;
        if (panDetail) {
          let panApiData = {};
          if (panDetail.verificationText) {
            try {
              const parsed = JSON.parse(panDetail.verificationText);
              panApiData = parsed?.data || parsed || {};
            } catch (e) { }
          }
          panResult = {
            number: panDetail.documentNumber || panApiData.pan_number || "N/A",
            fullName: panDetail.fullName || panApiData.full_name || panApiData.fullName || panApiData.name || "N/A",
            // Prioritize API data for Father's Name if available
            fatherName: panApiData.father_name || panApiData.fatherName || panApiData.fathers_name || panApiData.care_of || panDetail.fatherName || "N/A",
            dob: panApiData.dob || panApiData.date_of_birth || panApiData.dateOfBirth || panDetail.dateOfBirth || "DD/MM/YYYY",
            isVerified: panDetail.isVerified || panApiData.status === 'success' || panApiData.error === false
          };
        }

        // Parse Aadhaar Data
        let aadhaarResult = null;
        if (aadhaarDetail) {
          let aadhaarApiData = {};
          if (aadhaarDetail.verificationText) {
            try {
              const parsed = JSON.parse(aadhaarDetail.verificationText);
              aadhaarApiData = parsed?.data || parsed || {};
            } catch (e) { }
          }

          let addressString = "";
          if (aadhaarApiData.address && typeof aadhaarApiData.address === 'object') {
            const addr = aadhaarApiData.address;
            const addressParts = [
              addr.house, addr.street, addr.loc, addr.vtc, addr.po, addr.dist, addr.state, addr.country
            ].filter(Boolean);
            addressString = addressParts.join(", ");
          } else {
            addressString = aadhaarApiData.address || aadhaarDetail.address || "";
          }

          aadhaarResult = {
            number: aadhaarDetail.documentNumber || aadhaarApiData.aadhaar_number || "",
            fullName: aadhaarDetail.fullName || aadhaarApiData.full_name || "",
            dob: aadhaarDetail.dateOfBirth || aadhaarApiData.dob || "",
            fatherName: aadhaarApiData.care_of || aadhaarDetail.fatherName || aadhaarApiData.father_name || "N/A",
            address: addressString,
            state: aadhaarDetail.state || aadhaarApiData.state || "",
            gender: aadhaarApiData.gender || "",
            profileImage: aadhaarDetail.photoUrl || (aadhaarApiData.profile_image ? `data:image/jpeg;base64,${aadhaarApiData.profile_image}` : null),
            isVerified: true
          };
        }

        setIdentificationData({
          photo: photoDocument ? {
            url: photoDocument.filePath
              ? `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8001'}${photoDocument.filePath.startsWith('/') ? '' : '/'}${photoDocument.filePath}`
              : null
          } : null,
          pan: panResult,
          aadhaar: aadhaarResult
        });
      } catch (error) {
        console.error("Failed to fetch identification details:", error);
        toast.error("Failed to load identification details");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="flex items-center gap-2 mb-4">
          <Button variant="ghost" size="sm" onClick={() => navigate("/verify")} className="h-8 w-8 p-0">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-xl font-semibold">Identification Details</h1>
            <p className="text-xs text-muted-foreground">View your submitted identification documents</p>
          </div>
        </div>

        <div className="space-y-4">
          {/* Profile Photo */}
          <Card className="border">
            <CardHeader className="py-3 px-4 border-b">
              <CardTitle className="flex items-center gap-2 text-sm">
                <User className="h-4 w-4 text-primary" />
                Profile Photo
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              {identificationData.photo ? (
                <div className="border rounded-lg p-2 bg-muted/20 w-fit">
                  <img src={identificationData.photo.url} alt="Profile" className="w-32 h-32 object-cover rounded-lg" />
                </div>
              ) : (
                <div className="text-center py-6 border-2 border-dashed rounded-lg bg-muted/5">
                  <p className="text-xs text-muted-foreground">No profile photo uploaded yet</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* PAN Card Details */}
          {identificationData.pan ? (
            <Card className="border-2 border-blue-600/20 bg-gradient-to-br from-blue-50 to-white shadow-xl overflow-hidden max-w-lg mx-auto scale-95 origin-top relative mb-4">
              <CardContent className="p-0">
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-4 w-4" />
                      <div>
                        <h2 className="text-[10px] font-bold uppercase">Income Tax Department</h2>
                        <p className="text-[8px] opacity-90">GOVT. OF INDIA</p>
                      </div>
                    </div>
                    <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center border border-white/20">
                      <CheckCircle className="h-3.5 w-3.5 text-white" />
                    </div>
                  </div>
                </div>
                <div className="p-3">
                  <div className="text-center mb-3 border-b-2 border-dashed border-blue-200 pb-2">
                    <p className="text-[7px] text-blue-600 font-bold uppercase mb-0.5">Permanent Account Number Card</p>
                    <p className="text-xl font-bold text-gray-900 tracking-[0.15em] font-mono leading-none">{identificationData.pan.number}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-y-2 px-2">
                    <div className="col-span-2">
                      <p className="text-[7px] text-blue-600 font-bold uppercase">Name / नाम</p>
                      <p className="text-[11px] font-bold text-gray-900 leading-tight uppercase">{identificationData.pan.fullName}</p>
                    </div>
                    <div>
                      <p className="text-[7px] text-blue-600 font-bold uppercase">Father's Name / पिता का नाम</p>
                      <p className="text-[10px] font-bold text-gray-900 leading-tight uppercase">{identificationData.pan.fatherName}</p>
                    </div>
                    <div>
                      <p className="text-[7px] text-blue-600 font-bold uppercase">Date of Birth / जन्म तिथि</p>
                      <p className="text-[10px] font-bold text-gray-900 uppercase">{identificationData.pan.dob}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="border bg-white shadow-sm overflow-hidden">
              <CardHeader className="py-3 px-4 border-b">
                <CardTitle className="text-sm">PAN Card Details</CardTitle>
              </CardHeader>
              <CardContent className="py-6 text-center">
                <p className="text-xs text-muted-foreground mb-4">PAN Card Not Verified</p>
                <Button size="sm" onClick={() => navigate("/verify/fill-details/pan")}>Verify PAN Now</Button>
              </CardContent>
            </Card>
          )}

          {/* Aadhaar Card Details */}
          {identificationData.aadhaar ? (
            <Card className="border-2 border-blue-600/20 bg-gradient-to-br from-blue-50 to-white shadow-xl overflow-hidden max-w-lg mx-auto scale-95 origin-top relative mb-4">
              <CardContent className="p-0">
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <IdCard className="h-4 w-4" />
                      <div>
                        <h2 className="text-[10px] font-bold uppercase">Government of India</h2>
                        <p className="text-[8px] opacity-90">भारत सरकार</p>
                      </div>
                    </div>
                    <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center border border-white/20">
                      <CheckCircle className="h-3.5 w-3.5 text-white" />
                    </div>
                  </div>
                </div>
                <div className="p-3 flex gap-3">
                  <div className="shrink-0">
                    <div className="w-20 h-24 border-2 border-blue-600 rounded bg-white p-0.5">
                      {identificationData.aadhaar.profileImage ? (
                        <img src={identificationData.aadhaar.profileImage} alt="Profile" className="w-full h-full object-cover rounded" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-100"><IdCard className="h-6 w-6 text-gray-400" /></div>
                      )}
                    </div>
                  </div>
                  <div className="flex-1 space-y-1.5">
                    <div>
                      <p className="text-[7px] text-blue-600 font-bold uppercase">Name / नाम</p>
                      <p className="text-[11px] font-bold text-gray-900 leading-tight uppercase">{identificationData.aadhaar.fullName}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <p className="text-[7px] text-blue-600 font-bold uppercase">DOB / जन्म तिथि</p>
                        <p className="text-[10px] font-bold text-gray-900">{identificationData.aadhaar.dob}</p>
                      </div>
                      <div>
                        <p className="text-[7px] text-blue-600 font-bold uppercase">Gender / लिंग</p>
                        <p className="text-[10px] font-bold text-gray-900 uppercase">{identificationData.aadhaar.gender}</p>
                      </div>
                    </div>
                    {identificationData.aadhaar.fatherName && (
                      <div>
                        <p className="text-[7px] text-blue-600 font-bold uppercase">Care Of / संरक्षक</p>
                        <p className="text-[10px] font-bold text-gray-900 leading-tight uppercase">{identificationData.aadhaar.fatherName}</p>
                      </div>
                    )}
                  </div>
                </div>
                <div className="mt-3 pt-2 border-t-2 border-dashed border-blue-200 text-center pb-2">
                  <p className="text-[7px] text-blue-600 font-bold uppercase mb-0.5">Aadhaar No. / आधार संख्या</p>
                  <p className="text-lg font-bold text-gray-900 tracking-[0.2em] font-mono leading-none">
                    {identificationData.aadhaar.number?.slice(0, 4)} {identificationData.aadhaar.number?.slice(4, 8)} {identificationData.aadhaar.number?.slice(8, 12)}
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="border bg-white shadow-sm overflow-hidden">
              <CardHeader className="py-3 px-4 border-b">
                <CardTitle className="text-sm">Aadhaar Card Details</CardTitle>
              </CardHeader>
              <CardContent className="py-6 text-center">
                <p className="text-xs text-muted-foreground mb-4">Aadhaar Card Not Verified</p>
                <Button size="sm" variant="outline" onClick={() => navigate("/verify/fill-details/aadhar")}>Verify Aadhaar Now</Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default ViewIdentificationDetails;
