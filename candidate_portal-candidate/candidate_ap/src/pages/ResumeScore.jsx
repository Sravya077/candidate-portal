import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCredits } from "@/contexts/CreditsContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, TrendingUp, CreditCard, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import PurchaseCreditsModal from "@/components/PurchaseCreditsModal";

const ResumeScore = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { credits, deductCredits } = useCredits();
  const [isCalculating, setIsCalculating] = useState(false);
  const [jobDescType, setJobDescType] = useState("text");
  const [jobDescText, setJobDescText] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [jobDescFile, setJobDescFile] = useState(null);
  const [isPurchaseOpen, setIsPurchaseOpen] = useState(false);

  const [previousCalculations, setPreviousCalculations] = useState([
    { id: 1, resumeName: "Resume_John_Doe_2024.pdf", jobTitle: "Senior Frontend Developer", score: 87, date: "2024-10-28", hasJobDesc: true },
    { id: 2, resumeName: "Resume_Updated_Oct.pdf", jobTitle: "Product Manager", score: 92, date: "2024-10-25", hasJobDesc: true },
    { id: 3, resumeName: "Resume_Generic.pdf", jobTitle: "General Analysis", score: 78, date: "2024-10-20", hasJobDesc: false }
  ]);

  const getScoreColor = (score) => {
    if (score >= 85) return "text-green-600";
    if (score >= 70) return "text-yellow-600";
    return "text-red-600";
  };

  const handleCalculate = () => {
    if (!resumeFile) {
      toast({ title: "Resume Required", description: "Please upload your resume.", variant: "destructive" });
      return;
    }

    if (!deductCredits(2)) {
      toast({ title: "Insufficient Credits", description: "You need at least 2 credits.", variant: "destructive" });
      setIsPurchaseOpen(true);
      return;
    }

    setIsCalculating(true);
    
    setTimeout(() => {
      const newScore = Math.floor(Math.random() * 20) + 75;
      const newCalculation = {
        id: previousCalculations.length + 1,
        resumeName: resumeFile.name,
        jobTitle: jobDescText ? jobDescText.substring(0, 30) + "..." : "General Analysis",
        score: newScore,
        date: new Date().toISOString().split('T')[0],
        hasJobDesc: !!(jobDescText || jobDescFile)
      };
      
      setPreviousCalculations([newCalculation, ...previousCalculations]);
      setIsCalculating(false);
      
      toast({ title: `Score: ${newScore}% 🎉`, description: "Analysis complete. 2 credits used." });

      setResumeFile(null);
      setJobDescText("");
      setJobDescFile(null);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 md:px-6 lg:px-8 py-4 md:py-6 space-y-3">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => navigate("/me")} className="h-8 w-8 p-0">
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-base md:text-lg font-semibold">Resume Score</h1>
              <p className="text-xs text-muted-foreground">AI-powered analysis</p>
            </div>
          </div>

          <Button variant="outline" size="sm" className="h-7 gap-1.5" onClick={() => setIsPurchaseOpen(true)}>
            <CreditCard className="h-3.5 w-3.5" />
            <span className="text-sm font-semibold">{credits}</span>
          </Button>
        </div>

        {/* Upload Section */}
        <Card>
          <CardContent className="p-3 space-y-3">
            {/* Resume Upload */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Resume *</label>
              <Input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => setResumeFile(e.target.files?.[0])}
                className="cursor-pointer text-xs h-9"
              />
              {resumeFile && (
                <div className="flex items-center gap-1.5 text-xs text-green-600">
                  <FileText className="h-3.5 w-3.5" />
                  {resumeFile.name}
                </div>
              )}
            </div>

            {/* Job Description */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Job Description (Optional)</label>
              <Tabs value={jobDescType} onValueChange={setJobDescType}>
                <TabsList className="grid w-full grid-cols-2 h-8">
                  <TabsTrigger value="text" className="text-xs">Text</TabsTrigger>
                  <TabsTrigger value="file" className="text-xs">File</TabsTrigger>
                </TabsList>

                <TabsContent value="text" className="mt-2">
                  <Textarea
                    placeholder="Paste job description..."
                    value={jobDescText}
                    onChange={(e) => setJobDescText(e.target.value)}
                    className="min-h-[80px] resize-none text-xs"
                  />
                </TabsContent>

                <TabsContent value="file" className="mt-2">
                  <Input
                    type="file"
                    accept=".pdf,.doc,.docx,.txt"
                    onChange={(e) => setJobDescFile(e.target.files?.[0])}
                    className="cursor-pointer text-xs h-9"
                  />
                  {jobDescFile && (
                    <div className="flex items-center gap-1.5 text-xs text-blue-600 mt-2">
                      <FileText className="h-3.5 w-3.5" />
                      {jobDescFile.name}
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </div>

            {/* Calculate Button */}
            <Button
              onClick={handleCalculate}
              disabled={isCalculating || !resumeFile}
              className="w-full h-9 text-xs"
            >
              {isCalculating ? (
                <>
                  <div className="h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full animate-spin mr-1.5" />
                  Analyzing...
                </>
              ) : (
                <>
                  <TrendingUp className="h-3.5 w-3.5 mr-1.5" />
                  Calculate Score (2 Credits)
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* History */}
        {previousCalculations.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-sm font-semibold">History</h2>
            {previousCalculations.map((calc) => (
              <Card key={calc.id} className="hover:shadow-sm transition-shadow border">
                <CardContent className="p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-xs font-medium mb-1 truncate">{calc.resumeName}</h3>
                      <p className="text-xs text-muted-foreground mb-1.5">
                        {calc.jobTitle}
                      </p>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs h-4 px-1.5">
                          {calc.hasJobDesc ? "Job Match" : "General"}
                        </Badge>
                        <span className="text-xs text-muted-foreground">{new Date(calc.date).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-2xl font-bold ${getScoreColor(calc.score)}`}>
                        {calc.score}%
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <PurchaseCreditsModal open={isPurchaseOpen} onOpenChange={setIsPurchaseOpen} />
    </div>
  );
};

export default ResumeScore;
