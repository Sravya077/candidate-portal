import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCredits } from "@/contexts/CreditsContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  Upload, 
  FileText, 
  AlertTriangle, 
  CheckCircle2, 
  ShieldAlert, 
  ArrowLeft,
  Loader2,
  Info,
  CreditCard,
  Sparkles
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import PurchaseCreditsModal from "@/components/PurchaseCreditsModal";

const FakeOfferDetection = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { credits, deductCredits, addCredits } = useCredits();
  const [file, setFile] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [isPurchaseOpen, setIsPurchaseOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    role: "",
    address: ""
  });

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.size > 5 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Please upload a file smaller than 5MB",
          variant: "destructive",
        });
        return;
      }
      setFile(selectedFile);
      setResult(null);
    }
  };

  const handleInputChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const analyzeDocument = async () => {
    if (!file) return;
    
    if (!deductCredits(3)) {
      toast({
        title: "Insufficient Credits",
        description: "You need at least 3 credits to analyze a document.",
        variant: "destructive",
      });
      setIsPurchaseOpen(true);
      return;
    }
    
    setAnalyzing(true);
    
    // Simulate analysis
    setTimeout(() => {
      const mockResult = {
        isGenuine: Math.random() > 0.3,
        confidence: Math.floor(Math.random() * 30) + 70,
        redFlags: [
          { severity: "high", text: "Company email domain not verified" },
          { severity: "medium", text: "Unusual salary structure mentioned" },
          { severity: "low", text: "Generic job description" }
        ].filter(() => Math.random() > 0.5),
        greenFlags: [
          { text: "Official company letterhead detected" },
          { text: "Standard employment terms present" },
          { text: "Proper authorization signatures" }
        ].filter(() => Math.random() > 0.3)
      };
      
      setResult(mockResult);
      setAnalyzing(false);
      
      toast({
        title: mockResult.isGenuine ? "Document appears genuine ✓" : "Suspicious document ⚠️",
        description: `Analysis complete with ${mockResult.confidence}% confidence. 3 credits used.`,
      });
    }, 3000);
  };

  const getSeverityColor = (severity) => {
    switch(severity) {
      case "high": return "text-red-600 bg-red-500/10 border-red-500/20";
      case "medium": return "text-orange-600 bg-orange-500/10 border-orange-500/20";
      case "low": return "text-yellow-600 bg-yellow-500/10 border-yellow-500/20";
      default: return "text-gray-600 bg-gray-500/10 border-gray-500/20";
    }
  };

  const creditPackages = [
    { credits: 10, price: 4.99, popular: false },
    { credits: 25, price: 9.99, popular: true, bonus: "+5 free" },
    { credits: 50, price: 16.99, popular: false, bonus: "+10 free" },
    { credits: 100, price: 29.99, popular: false, bonus: "+25 free" }
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 md:px-6 lg:px-8 py-4 md:py-6 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => navigate("/me")}
              className="h-8"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back
            </Button>
          </div>

          {/* Credits Badge */}
          <Dialog open={isPurchaseOpen} onOpenChange={setIsPurchaseOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="h-8 gap-1.5">
                <CreditCard className="h-3.5 w-3.5" />
                <span className="font-bold">{credits}</span>
                <span className="text-xs text-muted-foreground">credits</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  Purchase Credits
                </DialogTitle>
                <DialogDescription>
                  Credits are used for AI-powered features like Resume Score Analysis and Fake Offer Detection.
                </DialogDescription>
              </DialogHeader>
              
              <div className="grid grid-cols-2 gap-3 mt-4">
                {creditPackages.map((pkg) => (
                  <Card 
                    key={pkg.credits}
                    className={`cursor-pointer hover:shadow-md transition-all ${
                      pkg.popular ? "border-primary shadow-md ring-2 ring-primary/20" : "border"
                    }`}
                    onClick={() => {
                      addCredits(pkg.credits);
                      setIsPurchaseOpen(false);
                      toast({
                        title: "Credits Added! 🎉",
                        description: `${pkg.credits} credits added to your account.`
                      });
                    }}
                  >
                    <CardContent className="p-3 text-center">
                      {pkg.popular && (
                        <Badge className="mb-2 text-xs h-4 bg-primary">Popular</Badge>
                      )}
                      <div className="text-2xl font-bold text-primary mb-1">{pkg.credits}</div>
                      {pkg.bonus && (
                        <div className="text-xs text-green-600 font-medium mb-1">{pkg.bonus}</div>
                      )}
                      <div className="text-sm text-muted-foreground mb-2">credits</div>
                      <div className="text-lg font-bold">${pkg.price}</div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <div className="mt-4 p-3 bg-muted/50 rounded-lg">
                <div className="text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Resume Score Analysis</span>
                    <span className="font-medium">2 credits</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Fake Offer Detection</span>
                    <span className="font-medium">3 credits</span>
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div>
          <h1 className="text-xl md:text-2xl font-semibold flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 md:h-6 md:w-6 text-primary" />
            Fake Offer Letter Detection
          </h1>
          <p className="text-xs md:text-sm text-muted-foreground mt-1">
            Verify the authenticity of your job offer letter
          </p>
        </div>

        {/* Info Card */}
        <div className="bg-primary/5 border border-primary/20 rounded-lg p-3 md:p-4 flex gap-3">
          <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
          <div className="text-xs md:text-sm text-muted-foreground">
            <p className="font-medium text-foreground mb-1">How it works</p>
            <p>Upload your offer letter and our AI analyzes company details, contact information, salary structure, and document authenticity to detect potential fraud.</p>
          </div>
        </div>

        {/* Form Section */}
        <Card className="border">
          <CardContent className="p-4 md:p-6">
            <h3 className="font-semibold text-base mb-4">Enter Details</h3>
            
            <div className="space-y-4">
              {/* File Upload */}
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Upload Offer Letter *</Label>
                {!file ? (
                  <label className="flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-6 cursor-pointer hover:border-primary/50 hover:bg-muted/30 transition-all">
                    <input
                      type="file"
                      className="hidden"
                      accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                      onChange={handleFileChange}
                    />
                    <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                    <p className="text-sm font-medium mb-1">Upload Offer Letter</p>
                    <p className="text-xs text-muted-foreground text-center">
                      PDF, DOC, DOCX, or Image (Max 5MB)
                    </p>
                  </label>
                ) : (
                  <div className="flex items-center gap-3 p-3 border rounded-lg bg-muted/30">
                    <FileText className="h-8 w-8 text-primary shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm line-clamp-1">{file.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {(file.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setFile(null);
                        setResult(null);
                      }}
                      className="text-xs"
                    >
                      Remove
                    </Button>
                  </div>
                )}
              </div>

              {/* Name */}
              <div className="space-y-1.5">
                <Label htmlFor="name" className="text-xs font-medium">Your Name *</Label>
                <Input 
                  id="name"
                  name="name"
                  placeholder="Enter Name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="h-10 text-sm"
                  required
                />
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-xs font-medium">Email from which Offer Letter is Received *</Label>
                <Input 
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Email from which Offer Letter is Received"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="h-10 text-sm"
                  required
                />
              </div>

              {/* Company Name */}
              <div className="space-y-1.5">
                <Label htmlFor="company" className="text-xs font-medium">Company Name *</Label>
                <Input 
                  id="company"
                  name="company"
                  placeholder="Enter Company Name"
                  value={formData.company}
                  onChange={handleInputChange}
                  className="h-10 text-sm"
                  required
                />
              </div>

              {/* Designation/Role */}
              <div className="space-y-1.5">
                <Label htmlFor="role" className="text-xs font-medium">Designation/Role *</Label>
                <Input 
                  id="role"
                  name="role"
                  placeholder="Enter Designation"
                  value={formData.role}
                  onChange={handleInputChange}
                  className="h-10 text-sm"
                  required
                />
              </div>

              {/* Company Address */}
              <div className="space-y-1.5">
                <Label htmlFor="address" className="text-xs font-medium">Company Address *</Label>
                <Input 
                  id="address"
                  name="address"
                  placeholder="Enter Company Address"
                  value={formData.address}
                  onChange={handleInputChange}
                  className="h-10 text-sm"
                  required
                />
              </div>

              {/* Credit Cost Info */}
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-primary/5 border border-primary/20">
                <span className="text-xs font-medium text-muted-foreground">Analysis Cost</span>
                <div className="flex items-center gap-1.5">
                  <CreditCard className="h-3.5 w-3.5 text-primary" />
                  <span className="text-sm font-bold text-primary">3 credits</span>
                </div>
              </div>

              {/* Submit Button */}
              <Button 
                onClick={analyzeDocument} 
                disabled={analyzing || !file}
                className="w-full h-11 text-sm font-medium"
              >
                {analyzing ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <ShieldAlert className="h-4 w-4 mr-2" />
                    Analyze Document (3 Credits)
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        {result && (
          <div className="space-y-3 animate-fade-in">
            {/* Overall Result */}
            <Card className={`border-2 ${result.isGenuine ? 'border-green-500/30 bg-green-500/5' : 'border-red-500/30 bg-red-500/5'}`}>
              <CardContent className="p-4 md:p-6">
                <div className="flex items-start gap-4">
                  {result.isGenuine ? (
                    <CheckCircle2 className="h-10 w-10 md:h-12 md:w-12 text-green-600 shrink-0" />
                  ) : (
                    <AlertTriangle className="h-10 w-10 md:h-12 md:w-12 text-red-600 shrink-0" />
                  )}
                  <div className="flex-1">
                    <h3 className="text-lg md:text-xl font-semibold mb-2">
                      {result.isGenuine ? 'Likely Genuine' : 'Potentially Fraudulent'}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      Based on our analysis, this offer letter appears to be {result.isGenuine ? 'authentic' : 'suspicious'}.
                    </p>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium">Confidence:</span>
                      <Badge variant={result.isGenuine ? "default" : "destructive"} className="text-xs">
                        {result.confidence}%
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Red Flags */}
            {result.redFlags.length > 0 && (
              <Card className="border">
                <CardContent className="p-4 md:p-6">
                  <h3 className="font-semibold text-sm md:text-base mb-3 flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-orange-600" />
                    Red Flags Detected
                  </h3>
                  <div className="space-y-2">
                    {result.redFlags.map((flag, index) => (
                      <div 
                        key={index}
                        className={`p-3 rounded-lg border ${getSeverityColor(flag.severity)}`}
                      >
                        <div className="flex items-start gap-2">
                          <Badge 
                            variant="outline" 
                            className={`text-xs shrink-0 ${getSeverityColor(flag.severity)}`}
                          >
                            {flag.severity}
                          </Badge>
                          <p className="text-xs md:text-sm flex-1">{flag.text}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Green Flags */}
            {result.greenFlags.length > 0 && (
              <Card className="border">
                <CardContent className="p-4 md:p-6">
                  <h3 className="font-semibold text-sm md:text-base mb-3 flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                    Positive Indicators
                  </h3>
                  <div className="space-y-2">
                    {result.greenFlags.map((flag, index) => (
                      <div 
                        key={index}
                        className="p-3 rounded-lg border bg-green-500/5 border-green-500/20"
                      >
                        <p className="text-xs md:text-sm text-green-800 dark:text-green-200">
                          ✓ {flag.text}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Recommendations */}
            <Card className="border bg-muted/30">
              <CardContent className="p-4 md:p-6">
                <h3 className="font-semibold text-sm md:text-base mb-3">Recommendations</h3>
                <ul className="space-y-2 text-xs md:text-sm text-muted-foreground">
                  <li className="flex gap-2">
                    <span>•</span>
                    <span>Verify the company's existence through official channels</span>
                  </li>
                  <li className="flex gap-2">
                    <span>•</span>
                    <span>Contact the company directly using verified contact details</span>
                  </li>
                  <li className="flex gap-2">
                    <span>•</span>
                    <span>Check for spelling errors and grammatical mistakes</span>
                  </li>
                  <li className="flex gap-2">
                    <span>•</span>
                    <span>Never pay any fees for job offers</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
      
      <PurchaseCreditsModal open={isPurchaseOpen} onOpenChange={setIsPurchaseOpen} />
    </div>
  );
};

export default FakeOfferDetection;
