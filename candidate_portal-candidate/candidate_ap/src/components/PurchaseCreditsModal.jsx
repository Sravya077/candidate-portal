import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sparkles, CreditCard, Check, FileText, ShieldAlert } from "lucide-react";
import { useCredits } from "@/contexts/CreditsContext";
import { useToast } from "@/hooks/use-toast";

const PurchaseCreditsModal = ({ open, onOpenChange }) => {
  const { addCredits } = useCredits();
  const { toast } = useToast();
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const creditPackages = [
    { credits: 10, price: 4.99, popular: false },
    { credits: 25, price: 9.99, popular: true, bonus: 5, label: "Most Popular" },
    { credits: 50, price: 16.99, popular: false, bonus: 10, label: "Best Value" },
    { credits: 100, price: 29.99, popular: false, bonus: 25, label: "Premium" }
  ];

  const handlePurchase = () => {
    if (!selectedPackage) return;
    
    setIsProcessing(true);
    
    // Simulate payment processing
    setTimeout(() => {
      const totalCredits = selectedPackage.credits + (selectedPackage.bonus || 0);
      addCredits(totalCredits);
      setIsProcessing(false);
      onOpenChange(false);
      setSelectedPackage(null);
      
      toast({
        title: "Purchase Successful! 🎉",
        description: `${totalCredits} credits added to your account.`
      });
    }, 1500);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Sparkles className="h-5 w-5 text-primary" />
            Purchase Credits
          </DialogTitle>
          <DialogDescription>
            Choose a credit package to unlock AI-powered features
          </DialogDescription>
        </DialogHeader>
        
        {!selectedPackage ? (
          <>
            {/* Package Selection */}
            <div className="grid grid-cols-2 gap-3 mt-4">
              {creditPackages.map((pkg) => (
                <button
                  key={pkg.credits}
                  onClick={() => setSelectedPackage(pkg)}
                  className={`relative p-4 rounded-lg border-2 hover:border-primary transition-all text-left ${
                    pkg.popular ? "border-primary bg-primary/5 shadow-sm" : "border-border hover:bg-accent"
                  }`}
                >
                  {pkg.popular && (
                    <Badge className="absolute -top-2 left-1/2 -translate-x-1/2 text-xs bg-primary">
                      {pkg.label}
                    </Badge>
                  )}
                  {pkg.bonus && !pkg.popular && (
                    <Badge className="absolute -top-2 left-1/2 -translate-x-1/2 text-xs bg-green-600">
                      {pkg.label}
                    </Badge>
                  )}
                  <div className="text-3xl font-bold text-primary mb-1">
                    {pkg.credits}
                    {pkg.bonus && <span className="text-lg text-green-600">+{pkg.bonus}</span>}
                  </div>
                  <div className="text-xs text-muted-foreground mb-2">credits</div>
                  <div className="text-xl font-bold">${pkg.price}</div>
                </button>
              ))}
            </div>

            {/* Features Info */}
            <div className="mt-4 p-4 bg-muted/50 rounded-lg">
              <h3 className="text-sm font-semibold mb-3">What you can do with credits:</h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <FileText className="h-3.5 w-3.5" />
                    Resume Score Analysis
                  </span>
                  <span className="font-semibold">2 credits</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Fake Offer Detection
                  </span>
                  <span className="font-semibold">3 credits</span>
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Payment Confirmation */}
            <div className="mt-4 space-y-4">
              <Card className="border-primary/20 bg-primary/5">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium">Selected Package</span>
                    <Badge className="bg-primary">
                      {selectedPackage.label || "Standard"}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-muted-foreground">Credits</span>
                    <span className="text-xl font-bold text-primary">
                      {selectedPackage.credits}
                      {selectedPackage.bonus && (
                        <span className="text-sm text-green-600"> +{selectedPackage.bonus} bonus</span>
                      )}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t">
                    <span className="font-semibold">Total Amount</span>
                    <span className="text-2xl font-bold">${selectedPackage.price}</span>
                  </div>
                </CardContent>
              </Card>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setSelectedPackage(null)}
                  disabled={isProcessing}
                  className="flex-1"
                >
                  Back
                </Button>
                <Button
                  onClick={handlePurchase}
                  disabled={isProcessing}
                  className="flex-1"
                >
                  {isProcessing ? (
                    <>
                      <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-4 w-4 mr-2" />
                      Pay ${selectedPackage.price}
                    </>
                  )}
                </Button>
              </div>

              <p className="text-xs text-center text-muted-foreground">
                Secure payment • Credits added instantly
              </p>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default PurchaseCreditsModal;
