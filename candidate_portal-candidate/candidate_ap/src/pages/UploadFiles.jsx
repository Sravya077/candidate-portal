import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Upload, FileText, X, CheckCircle, Loader2, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { verificationAPI } from "@/features/verification/store/api/verificationAPI.js";

const UploadFiles = () => {
  const navigate = useNavigate();
  const [selectedFileType, setSelectedFileType] = useState("");
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [previouslyUploadedFiles, setPreviouslyUploadedFiles] = useState([]);
  const [isLoadingFiles, setIsLoadingFiles] = useState(true);

  const fileTypes = [
    { value: "education", label: "Education" },
    { value: "experience", label: "Experience" },
    { value: "photo", label: "Photo" },
    { value: "criminal", label: "Police Verification Certificate (PVC)" },
    { value: "other", label: "Other" }
  ];

  // Load previously uploaded files
  useEffect(() => {
    const loadFiles = async () => {
      try {
        const data = await verificationAPI.getDocuments();
        const docs = (data.documents || []).map((doc) => ({
          id: doc.id,
          name: doc.documentType || doc.name,
          type: doc.documentCategory || "other",
          uploadedAt: doc.uploadedAt || doc.createdAt,
          url: doc.documentUrl || doc.url,
          filePath: doc.filePath || doc.file_path
        }));
        setPreviouslyUploadedFiles(docs);
      } catch (error) {
        console.error("Failed to load documents:", error);
        toast.error("Failed to load previously uploaded files");
      } finally {
        setIsLoadingFiles(false);
      }
    };
    loadFiles();
  }, []);

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      setSelectedFiles([...selectedFiles, ...files]);
      toast.success(`${files.length} file(s) selected`);
    }
  };

  const removeFile = (index) => {
    setSelectedFiles(selectedFiles.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (!selectedFileType) {
      toast.error("Please select a file type");
      return;
    }

    if (selectedFiles.length === 0) {
      toast.error("Please select at least one file to upload");
      return;
    }

    setIsUploading(true);

    try {
      // Map file type to document category
      const documentCategoryMap = {
        education: "Education",
        experience: "Experience",
        photo: "identification",
        criminal: "criminal",
        other: "others"
      };

      const documentTypeMap = {
        education: "Education Certificate",
        experience: "Experience Certificate",
        photo: "Profile Photo",
        criminal: "Police Verification Certificate",
        other: "Other Document"
      };

      const documentCategory = documentCategoryMap[selectedFileType] || "others";
      const documentType = documentTypeMap[selectedFileType] || "Document";

      // Upload each file
      const uploadPromises = selectedFiles.map(file =>
        verificationAPI.uploadDocument({
          file,
          documentCategory,
          documentType: `${documentType} - ${file.name}`
        })
      );

      await Promise.all(uploadPromises);

      toast.success(`${selectedFiles.length} file(s) uploaded successfully!`);

      // Reset form
      setSelectedFiles([]);
      setSelectedFileType("");

      // Reload previously uploaded files
      const data = await verificationAPI.getDocuments();
      const docs = (data.documents || []).map((doc) => ({
        id: doc.id,
        name: doc.documentType || doc.name,
        type: doc.documentCategory || "other",
        uploadedAt: doc.uploadedAt || doc.createdAt,
        url: doc.documentUrl || doc.url,
        filePath: doc.filePath || doc.file_path
      }));
      setPreviouslyUploadedFiles(docs);
    } catch (error) {
      console.error("Upload failed:", error);
      toast.error(error?.message || "Failed to upload files. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteFile = async (documentId) => {
    if (!window.confirm("Are you sure you want to delete this document?")) return;

    try {
      await verificationAPI.deleteDocument(documentId);
      toast.success("Document deleted successfully");

      // Refresh the file list
      const data = await verificationAPI.getDocuments();
      const docs = (data.documents || []).map((doc) => ({
        id: doc.id,
        name: doc.documentType || doc.name,
        type: doc.documentCategory || "other",
        uploadedAt: doc.uploadedAt || doc.createdAt,
        url: doc.documentUrl || doc.url,
        filePath: doc.filePath || doc.file_path
      }));
      setPreviouslyUploadedFiles(docs);
    } catch (error) {
      console.error("Delete failed:", error);
      toast.error(error?.message || "Failed to delete document. Please try again.");
    }
  };

  const getFileTypeLabel = (type) => {
    const found = fileTypes.find(ft => ft.value === type);
    return found ? found.label : type;
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Unknown date";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return "Unknown date";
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
            <h1 className="text-base md:text-lg font-semibold">Upload Files</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Select file type and upload multiple files</p>
          </div>
        </div>

        {isLoadingFiles ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
            {/* Upload Section - Only show if required documents (photo, education, experience) are not all uploaded */}
            {(() => {
              const hasPhoto = previouslyUploadedFiles.some(file =>
                file.type === "identification" &&
                (file.name?.toLowerCase().includes("photo") || file.name?.toLowerCase().includes("profile"))
              );
              const hasEducation = previouslyUploadedFiles.some(file =>
                file.type === "Education" || file.name?.toLowerCase().includes("education")
              );
              const hasExperience = previouslyUploadedFiles.some(file =>
                file.type === "Experience" || file.name?.toLowerCase().includes("experience")
              );
              const hasCriminal = previouslyUploadedFiles.some(file =>
                file.type === "criminal" || file.name?.toLowerCase().includes("police")
              );

              // Only hide if ALL required documents (including criminal) are uploaded
              // Logic: If user has uploaded all core 3 + criminal, then hide. 
              // If criminal is missing, show box.
              const allRequiredUploaded = hasPhoto && hasEducation && hasExperience && hasCriminal;

              if (allRequiredUploaded) return null;

              return (
                <Card className="border mb-3">
                  <CardHeader className="p-3 pb-2">
                    <CardTitle className="flex items-center gap-2 text-sm">
                      <Upload className="h-4 w-4 text-primary" />
                      Select File Type and Upload
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 p-3 pt-2">
                    {/* File Type Selection */}
                    <div className="space-y-1.5">
                      <Label htmlFor="fileType" className="text-xs">Select File Type *</Label>
                      <Select value={selectedFileType} onValueChange={setSelectedFileType}>
                        <SelectTrigger id="fileType" className="bg-muted/50 h-9 text-xs placeholder:text-[11px]">
                          <SelectValue placeholder="Select a file type" />
                        </SelectTrigger>
                        <SelectContent>
                          {fileTypes.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* File Input */}
                    <div className="space-y-1.5">
                      <Label htmlFor="files" className="text-xs">Upload Files</Label>
                      <Input
                        id="files"
                        type="file"
                        multiple
                        accept="image/*,.pdf,.doc,.docx"
                        onChange={handleFileSelect}
                        className="cursor-pointer h-9 text-xs placeholder:text-[11px] file:mr-2 file:h-7 file:px-2 file:rounded file:border-0 file:text-xs file:bg-primary file:text-primary-foreground"
                      />
                      <p className="text-[11px] text-muted-foreground">You can select multiple files. Max size: 5MB per file</p>
                    </div>

                    {/* Selected Files Preview */}
                    {selectedFiles.length > 0 && (
                      <div className="space-y-1.5">
                        <Label className="text-xs">Selected Files ({selectedFiles.length})</Label>
                        <div className="space-y-1.5 max-h-32 overflow-y-auto">
                          {selectedFiles.map((file, index) => (
                            <div
                              key={index}
                              className="flex items-center justify-between p-1.5 bg-muted/50 rounded-lg border"
                            >
                              <div className="flex items-center gap-1.5 flex-1 min-w-0">
                                <FileText className="h-3.5 w-3.5 text-primary shrink-0" />
                                <span className="text-xs truncate">{file.name}</span>
                                <span className="text-[11px] text-muted-foreground shrink-0">
                                  ({(file.size / 1024 / 1024).toFixed(2)} MB)
                                </span>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-5 w-5 p-0 shrink-0"
                                onClick={() => removeFile(index)}
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Upload Button */}
                    <Button
                      onClick={handleUpload}
                      disabled={!selectedFileType || selectedFiles.length === 0 || isUploading}
                      className="w-full h-9 text-xs"
                    >
                      {isUploading ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                          Uploading...
                        </>
                      ) : (
                        <>
                          <Upload className="h-3.5 w-3.5 mr-1.5" />
                          Upload Files
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              );
            })()}

            {/* Info message if all documents uploaded */}
            {(() => {
              const hasPhoto = previouslyUploadedFiles.some(file =>
                file.type === "identification" &&
                (file.name?.toLowerCase().includes("photo") || file.name?.toLowerCase().includes("profile"))
              );
              const hasEducation = previouslyUploadedFiles.some(file =>
                file.type === "Education" || file.name?.toLowerCase().includes("education")
              );
              const hasExperience = previouslyUploadedFiles.some(file =>
                file.type === "Experience" || file.name?.toLowerCase().includes("experience")
              );
              const hasCriminal = previouslyUploadedFiles.some(file =>
                file.type === "criminal" || file.name?.toLowerCase().includes("police")
              );

              const allRequiredUploaded = hasPhoto && hasEducation && hasExperience && hasCriminal;

              if (allRequiredUploaded) {
                return (
                  <Card className="border mb-3 bg-green-50 border-green-200">
                    <CardContent className="p-3">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <p className="text-xs text-green-800 font-medium">
                          All required documents (Photo, Education, Experience, PVC) have been uploaded. You can view your files below.
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                );
              }
              return null;
            })()}

            {/* Previously Uploaded Files */}
            <Card className="border">
              <CardHeader className="p-3 pb-2">
                <CardTitle className="text-sm">
                  {previouslyUploadedFiles.length > 0 ? "Uploaded Files" : "Previously Uploaded Files"}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-3 pt-2">
                {isLoadingFiles ? (
                  <div className="flex items-center justify-center py-6">
                    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                  </div>
                ) : previouslyUploadedFiles.length === 0 ? (
                  <div className="text-center py-6 text-xs text-muted-foreground">
                    No files uploaded yet. Upload your first file above.
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {previouslyUploadedFiles.map((file) => (
                      <div
                        key={file.id}
                        className="flex items-center justify-between p-2 bg-muted/30 rounded-lg border"
                      >
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          <div className="p-1.5 bg-primary/10 rounded-lg">
                            <FileText className="h-3.5 w-3.5 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-xs truncate">{file.name}</p>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <Badge variant="outline" className="text-[10px] h-4 px-1">
                                {getFileTypeLabel(file.type)}
                              </Badge>
                              <span className="text-[11px] text-muted-foreground">
                                Uploaded {formatDate(file.uploadedAt)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 text-[10px] px-2 text-primary hover:text-primary hover:bg-primary/5"
                            onClick={() => {
                              if (file.url) {
                                window.open(file.url, '_blank');
                              } else {
                                // Try to construct URL from filePath if available
                                const filePath = file.filePath || file.path;
                                if (filePath) {
                                  const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8001';
                                  window.open(`${baseUrl}${filePath}`, '_blank');
                                } else {
                                  toast.error("File URL not available");
                                }
                              }
                            }}
                          >
                            View
                          </Button>

                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0 text-red-500 hover:text-red-600 hover:bg-red-50"
                            onClick={() => handleDeleteFile(file.id)}
                            title="Delete document"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
};

export default UploadFiles;

