import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Info } from "lucide-react";

const Auth = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loginMode, setLoginMode] = useState("password");
  const [loginData, setLoginData] = useState({ mobile: "", password: "", otp: "" });
  const [signupStep, setSignupStep] = useState(1);
  const [signupData, setSignupData] = useState({ mobile: "", password: "", otp: "" });
  const [otpSent, setOtpSent] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    
    if (!loginData.mobile) {
      toast.error("Please enter mobile number");
      return;
    }

    if (loginMode === "password" && !loginData.password) {
      toast.error("Please enter password");
      return;
    }

    if (loginMode === "otp" && !otpSent) {
      // Send OTP
      await new Promise(resolve => setTimeout(resolve, 500));
      setOtpSent(true);
      toast.success("OTP sent to your mobile");
      return;
    }

    if (loginMode === "otp" && !loginData.otp) {
      toast.error("Please enter OTP");
      return;
    }

    // Mock login
    await new Promise(resolve => setTimeout(resolve, 800));
    
    login({
      mobile: loginData.mobile,
      name: "User",
      profileCompleted: false
    });
    
    toast.success("Login successful!");
    navigate("/home");
  };

  const handleSignupStep1 = async (e) => {
    e.preventDefault();
    
    if (!signupData.mobile || !signupData.password) {
      toast.error("Please fill all fields");
      return;
    }

    // Send OTP
    await new Promise(resolve => setTimeout(resolve, 500));
    setOtpSent(true);
    setSignupStep(2);
    toast.success("OTP sent to your mobile");
  };

  const handleSignupStep2 = async (e) => {
    e.preventDefault();
    
    if (!signupData.otp) {
      toast.error("Please enter OTP");
      return;
    }

    // Verify OTP and proceed to onboarding
    await new Promise(resolve => setTimeout(resolve, 800));
    
    login({
      mobile: signupData.mobile,
      name: "User",
      profileCompleted: false
    });
    
    toast.success("Account created!");
    navigate("/home");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-8">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">TalentGrid Suite</CardTitle>
          <CardDescription>Sign in or create an account</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="login" className="w-full" onValueChange={() => { setSignupStep(1); setOtpSent(false); }}>
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="login">Login</TabsTrigger>
              <TabsTrigger value="signup">Sign up</TabsTrigger>
            </TabsList>

            <TabsContent value="login" className="space-y-4">
              <div className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 rounded-lg p-4 border-2 border-blue-200">
                <p className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-3 text-center">
                  🚀 Quick Demo Access
                </p>
                <Button
                  type="button"
                  size="lg"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white shadow-md"
                  onClick={() => {
                    setLoginData({ mobile: "+1234567890", password: "demo123", otp: "" });
                    setLoginMode("password");
                    setTimeout(async () => {
                      await new Promise(resolve => setTimeout(resolve, 500));
                      login({
                        mobile: "+1234567890",
                        name: "Demo User",
                        fullName: "Demo User",
                        email: "demo@talentgrid-suite.com",
                        profileCompleted: true
                      });
                      toast.success("Logged in as demo user!");
                      navigate("/home");
                    }, 100);
                  }}
                >
                  <Info className="h-5 w-5 mr-2" />
                  One-Click Demo Login
                </Button>
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">Or login manually</span>
                </div>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="login-mobile">Mobile Number</Label>
                  <Input
                    id="login-mobile"
                    type="tel"
                    placeholder="+1 234 567 8900"
                    value={loginData.mobile}
                    onChange={(e) => setLoginData(prev => ({ ...prev, mobile: e.target.value }))}
                    required
                  />
                </div>

                {loginMode === "password" && (
                  <div className="space-y-2">
                    <Label htmlFor="login-password">Password</Label>
                    <Input
                      id="login-password"
                      type="password"
                      placeholder="Enter password"
                      value={loginData.password}
                      onChange={(e) => setLoginData(prev => ({ ...prev, password: e.target.value }))}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => { setLoginMode("otp"); setOtpSent(false); }}
                      className="text-xs text-muted-foreground hover:text-primary transition-colors"
                    >
                      Login with OTP
                    </button>
                  </div>
                )}

                {loginMode === "otp" && otpSent && (
                  <div className="space-y-2">
                    <Label htmlFor="login-otp">Enter OTP</Label>
                    <Input
                      id="login-otp"
                      type="text"
                      placeholder="Enter 6-digit OTP"
                      maxLength={6}
                      value={loginData.otp}
                      onChange={(e) => setLoginData(prev => ({ ...prev, otp: e.target.value }))}
                      required
                    />
                  </div>
                )}

                <Button type="submit" className="w-full">
                  {loginMode === "otp" && !otpSent ? "Send OTP" : "Login"}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup">
              {signupStep === 1 && (
                <form onSubmit={handleSignupStep1} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-mobile">Mobile Number *</Label>
                    <Input
                      id="signup-mobile"
                      type="tel"
                      placeholder="+1 234 567 8900"
                      value={signupData.mobile}
                      onChange={(e) => setSignupData(prev => ({ ...prev, mobile: e.target.value }))}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-password">Create Password *</Label>
                    <Input
                      id="signup-password"
                      type="password"
                      placeholder="Enter password"
                      value={signupData.password}
                      onChange={(e) => setSignupData(prev => ({ ...prev, password: e.target.value }))}
                      required
                    />
                    <p className="text-xs text-muted-foreground">
                      Minimum 6 characters
                    </p>
                  </div>

                  <Button type="submit" className="w-full">
                    Continue
                  </Button>
                </form>
              )}

              {signupStep === 2 && (
                <form onSubmit={handleSignupStep2} className="space-y-4">
                  <Alert className="bg-green-50 dark:bg-green-950 border-green-200">
                    <Info className="h-4 w-4 text-green-600" />
                    <AlertDescription className="text-xs text-green-800 dark:text-green-200">
                      OTP sent to {signupData.mobile}
                    </AlertDescription>
                  </Alert>

                  <div className="space-y-2">
                    <Label htmlFor="signup-otp">Enter OTP *</Label>
                    <Input
                      id="signup-otp"
                      type="text"
                      placeholder="Enter 6-digit OTP"
                      maxLength={6}
                      value={signupData.otp}
                      onChange={(e) => setSignupData(prev => ({ ...prev, otp: e.target.value }))}
                      required
                    />
                  </div>

                  <div className="flex gap-3">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => { setSignupStep(1); setOtpSent(false); }}
                      className="flex-1"
                    >
                      Back
                    </Button>
                    <Button type="submit" className="flex-1">
                      Verify & Continue
                    </Button>
                  </div>

                  <Button 
                    type="button" 
                    variant="link" 
                    size="sm"
                    className="w-full text-xs"
                    onClick={() => toast.success("OTP resent!")}
                  >
                    Resend OTP
                  </Button>
                </form>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;
