import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";

const steps = [
  { id: 1, title: "Identification", key: "identification" },
  { id: 2, title: "Personal", key: "personal" },
  { id: 3, title: "Educational", key: "educational" },
  { id: 4, title: "Experience", key: "experience" },
  { id: 5, title: "Emergency", key: "emergency" },
  { id: 6, title: "Criminal", key: "criminal" }
];

const VerificationWizard = ({ onClose }) => {
  const { updateVerifyStatus } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({});

  const progress = ((currentStep + 1) / steps.length) * 100;

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    updateVerifyStatus({
      status: "pending",
      sections: {
        identification: "complete",
        personal: "complete",
        educational: "complete",
        experience: "complete",
        emergency: "complete",
        criminal: "complete"
      }
    });

    toast.success("Verification submitted! We'll review within 24-48 hours.");
    onClose();
  };

  const renderStepContent = () => {
    const step = steps[currentStep];
    
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">{step.title}</h2>
        
        {/* Mock form fields */}
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Field 1</Label>
            <Input placeholder="Enter information" />
          </div>
          <div className="space-y-2">
            <Label>Field 2</Label>
            <Input placeholder="Enter information" />
          </div>
          <div className="space-y-2">
            <Label>Field 3</Label>
            <Input placeholder="Enter information" />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-background z-50 overflow-y-auto">
      <div className="w-full px-4 py-6">
        <div className="space-y-6">
          {/* Progress */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">Step {currentStep + 1} of {steps.length}</span>
              <span className="text-muted-foreground">{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} />
          </div>

          {/* Step Content */}
          <div className="min-h-[400px]">
            {renderStepContent()}
          </div>

          {/* Navigation */}
          <div className="flex gap-3 pt-6 border-t">
            {currentStep > 0 && (
              <Button variant="outline" onClick={handleBack} className="flex-1">
                <ChevronLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            )}
            <Button onClick={handleNext} className="flex-1">
              {currentStep < steps.length - 1 ? (
                <>
                  Next
                  <ChevronRight className="h-4 w-4 ml-2" />
                </>
              ) : (
                "Submit"
              )}
            </Button>
          </div>

          <Button variant="ghost" onClick={onClose} className="w-full">
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
};

export default VerificationWizard;
