import { useNavigate, useSearchParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";
import { toast } from "sonner";

const MockExam = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const type = searchParams.get("type") || "qwikhire";

    const handleStartAssessment = () => {
        toast.success("Assessment initiated successfully!", {
            description: "Our team will review your profile and contact you for the next steps."
        });
        // Stay on page or return home? 
        // User says "it should only show the start assessment webpage", 
        // so maybe navigate home after a delay or just show toast.
        setTimeout(() => navigate("/home"), 2000);
    };

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <Card className="w-full max-w-2xl">
                <CardHeader>
                    <CardTitle className="text-2xl">
                        {type === "voice" ? "Voice Screening Assessment" : "QwikHire Aptitude Test"}
                    </CardTitle>
                    <CardDescription>
                        Please read the instructions carefully before starting.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="bg-blue-50 text-blue-800 p-4 rounded-lg flex items-start gap-3">
                        <AlertCircle className="h-5 w-5 mt-0.5" />
                        <div className="text-sm">
                            <p className="font-semibold mb-1">Important Instructions:</p>
                            <ul className="list-disc list-inside space-y-1">
                                <li>Ensure you have a stable internet connection.</li>
                                <li>Do not refresh the page during the test.</li>
                                <li>{type === "voice" ? "Use a quiet room for voice recording." : "You cannot switch tabs during the test."}</li>
                                <li>Total duration: {type === "voice" ? "5 minutes" : "15 minutes"}.</li>
                                <li>Questions: {type === "voice" ? "3 JAM (Just A Minute) Topics (30s each)" : "5 Multiple Choice Questions"}.</li>
                            </ul>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                        <Button variant="outline" onClick={() => navigate("/home")}>Cancel</Button>
                        <Button onClick={handleStartAssessment}>Start Assessment</Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default MockExam;
