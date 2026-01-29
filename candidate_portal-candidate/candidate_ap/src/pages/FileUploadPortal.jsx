import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Upload, FileText, GraduationCap, Briefcase, User, FolderOpen, X, CheckCircle, FileCheck } from "lucide-react";
import { toast } from "sonner";

const FileUploadPortal = () => {
  const navigate = useNavigate();
  const [fileType, setFileType] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadedFiles, setUploadedFiles] = useState([
    { id: 1, name: "Resume_John_Doe.pdf", type: "resume", date: "1 day ago" },
    { id: 2, name: "B.Tech Certificate.pdf", type: "education", date: "2 days ago" },
    { id: 3, name: "Experience Letter.pdf", type: "experience", date: "1 week ago" }
  ]);

  const fileTypes = [
    { value: "resume", label: "Resume/CV", icon: FileCheck },
    { value: "education", label: "Education Files", icon: GraduationCap },
    { value: "experience", label: "Experience Files", icon: Briefcase },
    { value: "photo", label: "Photo Files", icon: User },
    { value: "others", label: "Other Files", icon: FolderOpen }
  ];

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("File size must be less than 5MB");
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!fileType) {
      toast.error("Please select a file type");
      return;
    }
    if (!selectedFile) {
      toast.error("Please select a file to upload");
      return;
    }

    try {
      // Simulate file upload
      // In real app: Upload to server, store in datafillfile table
      await new Promise(resolve => setTimeout(resolve, 1500));

      const newFile = {
        id: uploadedFiles.length + 1,
        name: selectedFile.name,
        type: fileType,
        date: "Just now"
      };

      setUploadedFiles([newFile, ...uploadedFiles]);
      setSelectedFile(null);
      setFileType("");
      
      // Reset file input
      const fileInput = document.getElementById("fileInput");
      if (fileInput) fileInput.value = "";

      toast.success("File uploaded successfully!");
    } catch (error) {
      toast.error("Upload failed. Please try again.");
    }
  };

  const handleRemove = (fileId) => {
    setUploadedFiles(uploadedFiles.filter(f => f.id !== fileId));
    toast.success("File removed");
  };

  const getFileTypeIcon = (type) => {
    const typeObj = fileTypes.find(t => t.value === type);
    return typeObj ? typeObj.icon : FileText;
  };

  const getFileTypeLabel = (type) => {
    const typeObj = fileTypes.find(t => t.value === type);
    return typeObj ? typeObj.label : "Unknown";
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 md:px-6 lg:px-8 py-4 md:py-6">
        {/* Header */}
        <div className="flex items-center gap-2 mb-4">
          <Button variant="ghost" size="sm" onClick={() => navigate("/verify/fill-details")} className="h-8 w-8 p-0">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-lg md:text-xl font-semibold">File Upload</h1>
            <p className="text-xs text-muted-foreground">Upload supporting documents for verification</p>
          </div>
        </div>

        {/* Upload Form */}
        <Card className="border mb-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5 text-primary" />
              Upload New File
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* File Type Selection */}
            <div className="space-y-2">
              <Label htmlFor="fileType" className="text-sm">File Type *</Label>
              <Select value={fileType} onValueChange={setFileType}>
                <SelectTrigger id="fileType" className="bg-muted/50">
                  <SelectValue placeholder="Select file type" />
                </SelectTrigger>
                <SelectContent>
                  {fileTypes.map((type) => {
                    const Icon = type.icon;
                    return (
                      <SelectItem key={type.value} value={type.value}>
                        <div className="flex items-center gap-2">
                          <Icon className="h-4 w-4" />
                          <span>{type.label}</span>
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            {/* File Input */}
            <div className="space-y-2">
              <Label htmlFor="fileInput" className="text-sm">Select File *</Label>
              <Input
                id="fileInput"
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                onChange={handleFileSelect}
                className="cursor-pointer file:mr-2 file:h-8 file:px-3 file:rounded file:border-0 file:text-sm file:bg-primary file:text-primary-foreground"
              />
              {selectedFile && (
                <div className="flex items-center gap-2 p-2 bg-green-500/10 border border-green-500/20 rounded-md">
                  <FileText className="h-4 w-4 text-green-600" />
                  <span className="text-xs font-medium text-green-600 flex-1">{selectedFile.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </span>
                </div>
              )}
              <p className="text-xs text-muted-foreground">
                Supported formats: PDF, DOC, DOCX, TXT. Max size: 5MB
              </p>
              {fileType === "resume" && (
                <div className="p-2 bg-blue-500/10 border border-blue-500/20 rounded-md">
                  <p className="text-xs text-blue-700 dark:text-blue-400">
                    <span className="font-medium">💡 Tip:</span> Upload your latest resume/CV in PDF format for best compatibility with recruiters.
                  </p>
                </div>
              )}
            </div>

            {/* Upload Button */}
            <Button
              onClick={handleUpload}
              disabled={!fileType || !selectedFile}
              className="w-full h-11"
              size="lg"
            >
              <Upload className="h-4 w-4 mr-2" />
              Upload File
            </Button>
          </CardContent>
        </Card>

        {/* Uploaded Files List */}
        <Card className="border">
          <CardHeader>
            <CardTitle className="text-base">Uploaded Files ({uploadedFiles.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {uploadedFiles.length === 0 ? (
              <div className="text-center py-8">
                <FolderOpen className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">No files uploaded yet</p>
              </div>
            ) : (
              <div className="space-y-2">
                {uploadedFiles.map((file) => {
                  const Icon = getFileTypeIcon(file.type);
                  return (
                    <div
                      key={file.id}
                      className="flex items-center gap-3 p-3 rounded-lg border bg-muted/20 hover:bg-muted/40 transition-colors"
                    >
                      <div className="p-2 rounded-lg bg-primary/10">
                        <Icon className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm line-clamp-1">{file.name}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-xs">
                            {getFileTypeLabel(file.type)}
                          </Badge>
                          <span className="text-xs text-muted-foreground">•</span>
                          <span className="text-xs text-muted-foreground">Uploaded {file.date}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0"
                          onClick={() => handleRemove(file.id)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Info Card */}
        <Card className="border mt-4 bg-muted/30">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">
              <span className="font-medium text-foreground">Note:</span> These are supporting documents that will help our team verify your information. 
              Files are stored securely and will be reviewed by our verification team.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default FileUploadPortal;

