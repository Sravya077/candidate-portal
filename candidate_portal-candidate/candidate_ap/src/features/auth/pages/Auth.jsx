import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Mail, Phone, ArrowRight, Loader2, Shield, CheckCircle2 } from "lucide-react";
import { authAPI } from "../store/api/authAPI.js";
import { setAccessToken } from "@/utils/csrf.js";
import { isValidEmailStrict, validatePhoneNumberStrict } from "@/utils/validators.js";

const Auth = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  // Refs to prevent duplicate API calls
  const isLoginInProgress = useRef(false);
  const isInitiateInProgress = useRef(false);
  const last429ErrorTime = useRef(0);
  const COOLDOWN_AFTER_429_MS = 10000; // 10 seconds cooldown after 429 error

  // State management
  const [step, setStep] = useState(1); // 1: input, 2: OTP/Password, 3: complete registration
  const [input, setInput] = useState("");
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [registrationData, setRegistrationData] = useState({
    name: "",
    password: "",
    confirmPassword: "",
    email: "",
    phoneNumber: ""
  });
  const [isRegistered, setIsRegistered] = useState(false);
  const [inputType, setInputType] = useState(null); // 'email' or 'phoneNumber'
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [forgotPasswordStep, setForgotPasswordStep] = useState(1); // 1: Initiate, 2: Complete
  const [errors, setErrors] = useState({}); // Field-specific errors

  // Detect if input is email or phone
  const detectInputType = (value) => {
    if (isValidEmailStrict(value.trim())) {
      return 'email';
    }

    const formattedPhone = validatePhoneNumberStrict(value.trim());
    if (formattedPhone) {
      return 'phoneNumber';
    }

    return null;
  };

  // Handle input change
  const handleInputChange = (e) => {
    const value = e.target.value;
    setInput(value);
    const detected = detectInputType(value);
    setInputType(detected);
  };

  // Step 1: Initiate registration/login (send OTP)
  const handleInitiate = async (e) => {
    e.preventDefault();

    // Prevent duplicate calls
    if (isInitiateInProgress.current || isLoading) {
      console.log("⏸️ Initiate registration already in progress, skipping duplicate call");
      return;
    }

    // Check cooldown after 429 error
    const timeSinceLast429 = Date.now() - last429ErrorTime.current;
    if (timeSinceLast429 < COOLDOWN_AFTER_429_MS) {
      const remainingSeconds = Math.ceil((COOLDOWN_AFTER_429_MS - timeSinceLast429) / 1000);
      toast.error(`Please wait ${remainingSeconds} more second(s) before trying again.`);
      return;
    }

    if (!input.trim()) {
      toast.error("Please enter your email or phone number");
      return;
    }

    const detected = detectInputType(input);
    if (!detected) {
      toast.error("Please enter a valid email or phone number");
      return;
    }

    isInitiateInProgress.current = true;
    setIsLoading(true);
    try {
      const response = await authAPI.initiateRegistration(input);

      // Store the input type and value for next steps
      if (detected === 'email') {
        setRegistrationData(prev => ({
          ...prev,
          email: input.trim(),
          phoneNumber: "" // Reset phone number, will be asked in step 3
        }));
      } else {
        setRegistrationData(prev => ({
          ...prev,
          phoneNumber: input.replace(/\s/g, ''),
          email: "" // Reset email, will be asked in step 3
        }));
      }

      // Check if user is already registered
      if (response.isRegistered) {
        // User exists - show password login
        setIsRegistered(true);
        setStep(2); // Show password field
        // Use email from response (required for login) or detected email
        const loginEmail = response.email || (detected === 'email' ? input.trim() : '');
        setRegistrationData(prev => ({
          ...prev,
          email: loginEmail,
          password: "" // Reset password field
        }));
        // If user entered phone but we have email, update input display
        if (detected === 'phoneNumber' && response.email) {
          setInput(response.email);
          setInputType('email');
        }
        toast.info("Please enter your password to login");
      } else {
        // New user - proceed with OTP
        setIsRegistered(false);
        setStep(2);

        // Check if OTP is returned in response (Mock Mode) - CRITICAL FOR TESTING
        if (response.otp) {
          console.log("🔑 MOCK OTP RECEIVED:", response.otp);
          toast.success(`OTP sent! For testing: ${response.otp}`, {
            duration: 10000, // Show for 10 seconds
            action: {
              label: "Copy",
              onClick: () => navigator.clipboard.writeText(response.otp)
            }
          });
        } else {
          toast.success(response.message || "OTP sent successfully!");
        }
      }
    } catch (error) {
      // Handle 429 errors specifically
      if (error.response?.status === 429 || error.message?.includes('Too many')) {
        last429ErrorTime.current = Date.now();
        toast.error("Too many login attempts. Please wait 10 seconds before trying again.");
      } else {
        toast.error(error.message || "Failed to send OTP. Please try again.");
      }
    } finally {
      setIsLoading(false);
      isInitiateInProgress.current = false;
    }
  };

  // Step 2: Verify OTP or Login with Password
  const handleVerifyOTP = async (e) => {
    e.preventDefault();

    if (isRegistered && registrationData.password) {
      // Password login flow
      if (!registrationData.password.trim()) {
        toast.error("Please enter your password");
        return;
      }

      // Prevent duplicate login calls
      if (isLoginInProgress.current || isLoading) {
        console.log("⏸️ Login already in progress, skipping duplicate call");
        return;
      }

      // Check cooldown after 429 error
      const timeSinceLast429 = Date.now() - last429ErrorTime.current;
      if (timeSinceLast429 < COOLDOWN_AFTER_429_MS) {
        const remainingSeconds = Math.ceil((COOLDOWN_AFTER_429_MS - timeSinceLast429) / 1000);
        toast.error(`Please wait ${remainingSeconds} more second(s) before trying again.`);
        return;
      }

      isLoginInProgress.current = true;
      setIsLoading(true);
      try {
        // Use email for login (backend requires email for candidate login)
        const username = registrationData.email || input.trim();
        const response = await authAPI.candidateLogin(username, registrationData.password);

        // Store access token from login response
        // Response format: { "message": "...", "accessToken": "..." }
        const accessToken = response?.accessToken || response?.data?.accessToken;
        if (accessToken) {
          console.log("✅ Login successful - Saving access token:", {
            hasToken: !!accessToken,
            tokenLength: accessToken.length,
            tokenPreview: `${accessToken.substring(0, 50)}...`,
            message: response?.message || "Login successful"
          });
          setAccessToken(accessToken);
          console.log("✅ Access token saved to localStorage - will be used for all API calls");
        } else {
          console.error("❌ Login response missing accessToken:", response);
          toast.error("Login successful but token not received. Please try again.");
        }

        // Login with basic user info from response (don't call /auth/me)
        login({
          email: username,
          profileCompleted: true, // Skip onboarding - go directly to dashboard
          // Add any other user info from response if available
          ...(response.user || {}),
        });

        toast.success("Login successful!");
        navigate("/home");
      } catch (error) {
        // Handle 429 errors specifically
        if (error.response?.status === 429 || error.message?.includes('Too many')) {
          last429ErrorTime.current = Date.now();
          toast.error("Too many login attempts. Please wait 10 seconds before trying again.");
        } else {
          toast.error(error.message || "Invalid credentials. Please try again.");
        }
      } finally {
        setIsLoading(false);
        isLoginInProgress.current = false;
      }
      return;
    }

    // OTP verification flow
    if (!otp.trim() || otp.trim().length !== 6) {
      toast.error("Please enter a valid 6-digit OTP");
      return;
    }

    setIsLoading(true);
    try {
      const response = await authAPI.verifyRegistrationOTP(input, otp);

      // For signup, move to step 3 (complete registration)
      setStep(3);
      toast.success("OTP verified! Please complete your registration.");
    } catch (error) {
      toast.error(error.message || "Invalid OTP. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };


  // Check phone availability on blur
  const checkPhoneAvailability = async (phone) => {
    // Only check if phone is not the primary login method (i.e. if user signed up with email)
    if (inputType === 'phoneNumber') return;

    if (!phone) return;

    // Strict validation: must be 10 digits and start with 6-9
    const phoneRegex = /^[6-9]\d{9}$/;

    if (!phoneRegex.test(phone)) {
      setErrors(prev => ({ ...prev, phoneNumber: "Invalid phone number. Must be 10 digits starting with 6-9" }));
      return;
    }

    try {
      const response = await authAPI.checkPhone(phone);
      if (response && response.exists) {
        setErrors(prev => ({ ...prev, phoneNumber: "This number already exists in database" }));
        toast.error("This phone number is already registered used.");
      } else {
        setErrors(prev => ({ ...prev, phoneNumber: null }));
      }
    } catch (error) {
      console.error("Phone check failed", error);
    }
  };

  // Step 3: Complete registration
  const handleCompleteRegistration = async (e) => {
    e.preventDefault();

    if (!registrationData.name.trim()) {
      toast.error("Please enter your name");
      return;
    }

    if (!registrationData.password || registrationData.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    if (registrationData.password !== registrationData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    // Validate required fields based on input type
    if (inputType === 'phoneNumber' && !registrationData.email) {
      toast.error("Please provide an email address for login");
      return;
    }

    if (inputType === 'email' && !registrationData.phoneNumber) {
      toast.error("Please provide a phone number");
      return;
    }

    setIsLoading(true);
    setErrors({}); // Clear previous errors
    try {
      // Build payload - ensure both email and phoneNumber are provided
      const payload = {
        email: inputType === 'email' ? input.trim() : registrationData.email,
        phoneNumber: inputType === 'phoneNumber' ? input.replace(/\s/g, '') : registrationData.phoneNumber,
        name: registrationData.name.trim(),
        password: registrationData.password,
      };

      // Validate payload before sending
      if (!payload.email || !payload.phoneNumber) {
        toast.error("Please fill in all required fields");
        setIsLoading(false);
        return;
      }

      // Final strict validation for phone number before API call
      const phoneRegex = /^[6-9]\d{9}$/;
      if (!phoneRegex.test(payload.phoneNumber)) {
        setErrors(prev => ({ ...prev, phoneNumber: "Invalid phone number. Must be 10 digits starting with 6-9" }));
        toast.error("Invalid phone number format");
        setIsLoading(false);
        return;
      }



      const response = await authAPI.completeRegistration(payload);

      // Auto-login after successful registration
      // Prevent duplicate login calls
      if (isLoginInProgress.current) {
        console.log("⏸️ Login already in progress, skipping auto-login");
        toast.success("Registration successful! Please login.");
        setStep(1);
        setInput(payload.email);
        return;
      }

      isLoginInProgress.current = true;
      try {
        const loginResponse = await authAPI.candidateLogin(payload.email, payload.password);

        // Store access token from registration auto-login response
        // Response format: { "message": "...", "accessToken": "..." }
        const accessToken = loginResponse?.accessToken || loginResponse?.data?.accessToken;
        if (accessToken) {
          console.log("✅ Registration auto-login successful - Saving access token:", {
            hasToken: !!accessToken,
            tokenLength: accessToken.length,
            tokenPreview: `${accessToken.substring(0, 50)}...`,
            message: loginResponse?.message || "Login successful"
          });
          setAccessToken(accessToken);
          console.log("✅ Access token saved to localStorage - will be used for all API calls");
        } else {
          console.error("❌ Registration login response missing accessToken:", loginResponse);
          toast.error("Registration successful but token not received. Please login manually.");
        }

        // Login with basic user info (don't call /auth/me)
        login({
          email: payload.email,
          name: payload.name,
          profileCompleted: true, // Skip onboarding - go directly to dashboard
          // Add any other user info from response if available
          ...(loginResponse.user || {}),
        });

        toast.success("Registration successful! Welcome!");
        navigate("/home");
      } catch (loginError) {
        // Registration successful but auto-login failed
        // Handle 429 errors specifically
        if (loginError.response?.status === 429 || loginError.message?.includes('Too many')) {
          toast.error("Registration successful! Too many login attempts. Please wait a moment and login manually.");
        } else {
          toast.success("Registration successful! Please login.");
        }
        setStep(1);
        setInput(payload.email);
        setOtp("");
        setRegistrationData({
          name: "",
          password: "",
          confirmPassword: "",
          email: payload.email,
          phoneNumber: payload.phoneNumber || ""
        });
      } finally {
        isLoginInProgress.current = false;
      }
    } catch (error) {
      // Check for phone uniqueness error
      const message = error.message || "";
      if (message.includes("Phone number already in use") || message.includes("already exist")) {
        setErrors({ phoneNumber: "This number already exists in database" });
        toast.error("Please use a different phone number");
      } else {
        // Handle 429 errors for registration
        if (error.response?.status === 429 || message.includes('Too many')) {
          toast.error("Too many registration attempts. Please wait a moment before trying again.");
        } else {
          toast.error(message || "Registration failed. Please try again.");
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Forgot Password Handler
  const handleForgotPasswordSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (forgotPasswordStep === 1) {
        // Initiate Reset
        await authAPI.initiateForgotPassword(input);
        toast.success("OTP sent for password reset");
        setForgotPasswordStep(2);
      } else {
        // Complete Reset
        if (registrationData.password !== registrationData.confirmPassword) {
          toast.error("Passwords do not match");
          setIsLoading(false);
          return;
        }

        await authAPI.completeForgotPassword({
          input: input,
          otp: otp,
          newPassword: registrationData.password,
          confirmPassword: registrationData.confirmPassword
        });

        toast.success("Password reset successful! Please login.");
        setIsForgotPassword(false);
        setForgotPasswordStep(1);
        setRegistrationData(prev => ({ ...prev, password: "", confirmPassword: "" }));
        // Remain on step 2 (Login) but switch back to normal login view
      }
    } catch (error) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  // Candidate Portal SVG Illustration
  const CandidatePortalSVG = () => (
    <svg viewBox="0 0 600 600" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Background gradient */}
      <defs>
        <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: '#3b82f6', stopOpacity: 0.1 }} />
          <stop offset="100%" style={{ stopColor: '#8b5cf6', stopOpacity: 0.1 }} />
        </linearGradient>
        <linearGradient id="grad2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: '#3b82f6', stopOpacity: 0.2 }} />
          <stop offset="100%" style={{ stopColor: '#8b5cf6', stopOpacity: 0.2 }} />
        </linearGradient>
      </defs>

      {/* Main person figure */}
      <g transform="translate(300, 200)">
        {/* Head */}
        <circle cx="0" cy="-80" r="50" fill="#3b82f6" opacity="0.2" />
        <circle cx="0" cy="-80" r="40" fill="#fff" />

        {/* Body/Torso */}
        <rect x="-60" y="-20" width="120" height="180" rx="20" fill="url(#grad1)" />
        <rect x="-50" y="-10" width="100" height="160" rx="15" fill="#3b82f6" opacity="0.1" />

        {/* Briefcase/Portfolio */}
        <rect x="40" y="20" width="60" height="80" rx="5" fill="#8b5cf6" opacity="0.3" />
        <rect x="45" y="25" width="50" height="70" rx="3" fill="#8b5cf6" opacity="0.5" />
        <line x1="70" y1="25" x2="70" y2="95" stroke="#8b5cf6" strokeWidth="3" />

        {/* Certificate/Badge */}
        <rect x="-100" y="30" width="50" height="60" rx="5" fill="#10b981" opacity="0.3" />
        <circle cx="-75" cy="50" r="8" fill="#10b981" opacity="0.6" />
        <path d="M -75 50 L -75 70 L -90 70" stroke="#10b981" strokeWidth="2" fill="none" />

        {/* Skills/Stars around */}
        <g>
          <circle cx="-120" cy="-100" r="15" fill="#fbbf24" opacity="0.3" />
          <path d="M -120 -100 L -115 -90 L -105 -90 L -113 -82 L -110 -72 L -120 -78 L -130 -72 L -127 -82 L -135 -90 L -125 -90 Z" fill="#fbbf24" opacity="0.6" />

          <circle cx="120" cy="-60" r="12" fill="#3b82f6" opacity="0.3" />
          <path d="M 120 -60 L 115 -52 L 107 -52 L 113 -46 L 110 -38 L 120 -42 L 130 -38 L 127 -46 L 133 -52 L 125 -52 Z" fill="#3b82f6" opacity="0.6" />

          <circle cx="140" cy="80" r="10" fill="#8b5cf6" opacity="0.3" />
          <path d="M 140 80 L 136 86 L 129 86 L 134 91 L 132 98 L 140 94 L 148 98 L 146 91 L 151 86 L 144 86 Z" fill="#8b5cf6" opacity="0.6" />
        </g>

        {/* Career path lines */}
        <path d="M -150 150 Q -100 100 -50 150 T 50 150" stroke="#3b82f6" strokeWidth="2" fill="none" opacity="0.3" strokeDasharray="5,5" />

        {/* Growth arrow */}
        <path d="M -80 -120 L -40 -80 L -60 -80 L -60 -40 L -20 -40 L -20 -60 L 20 -100" stroke="#10b981" strokeWidth="3" fill="none" opacity="0.4" markerEnd="url(#arrowhead)" />
        <defs>
          <marker id="arrowhead" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
            <polygon points="0 0, 10 3, 0 6" fill="#10b981" opacity="0.4" />
          </marker>
        </defs>
      </g>

      {/* Text elements */}
      <text x="300" y="450" fontSize="24" fontWeight="600" fill="#3b82f6" textAnchor="middle" opacity="0.7">
        Your Career Journey Starts Here
      </text>
      <text x="300" y="480" fontSize="16" fill="#6b7280" textAnchor="middle" opacity="0.6">
        Verified Profile • Trusted Opportunities
      </text>
    </svg>
  );

  return (
    <div className="h-screen w-screen overflow-hidden flex bg-gradient-to-br from-primary/5 via-background to-background">
      {/* Left Side - Form */}
      <div className="flex-1 flex items-center justify-center p-8 lg:p-12">
        <div className="w-full max-w-md space-y-8">
          {/* Logo and Title */}
          <div className="space-y-4 text-center lg:text-left">
            <div className="flex items-center justify-center lg:justify-start gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
                <Shield className="h-6 w-6 text-white" />
              </div>
              <CardTitle className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                TalentGrid Suite
              </CardTitle>
            </div>
            <CardDescription className="text-lg">
              Enter your email or phone number to get started
            </CardDescription>
          </div>

          {/* Form Card */}
          <Card className="border-0 shadow-xl bg-background/95 backdrop-blur">
            <CardContent className="p-6 space-y-6">
              {/* Step 1: Input Email/Phone */}
              {step === 1 && (
                <form onSubmit={handleInitiate} className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="input" className="text-sm font-medium">
                      Email or Phone Number
                    </Label>
                    <div className="relative">
                      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                        {inputType === 'email' ? (
                          <Mail className="h-5 w-5" />
                        ) : inputType === 'phoneNumber' ? (
                          <Phone className="h-5 w-5" />
                        ) : (
                          <Mail className="h-5 w-5 opacity-50" />
                        )}
                      </div>
                      <Input
                        id="input"
                        type="text"
                        placeholder="Enter email or phone number"
                        value={input}
                        onChange={handleInputChange}
                        className="pl-11 h-12 text-base"
                        required
                      />
                    </div>
                    {inputType && (
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3 text-green-600" />
                        {inputType === 'email' ? 'Valid email detected' : 'Valid phone number detected'}
                      </p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-12 text-base font-medium"
                    disabled={isLoading || !inputType || isInitiateInProgress.current || (Date.now() - last429ErrorTime.current < COOLDOWN_AFTER_429_MS)}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Sending OTP...
                      </>
                    ) : (
                      <>
                        Continue
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </form>
              )}

              {/* Step 2: Verify OTP or Password Login */}
              {step === 2 && (
                <div className="space-y-4">
                  {/* Password Login Flow */}
                  {isRegistered && !isForgotPassword ? (
                    <form onSubmit={handleVerifyOTP} className="space-y-4">
                      <Alert className="bg-primary/5 border-primary/20">
                        <CheckCircle2 className="h-4 w-4 text-primary" />
                        <AlertDescription className="text-sm">
                          Account found. Please enter your password.
                        </AlertDescription>
                      </Alert>

                      <div className="space-y-2">
                        <Label htmlFor="password" className="text-sm font-medium">
                          Password
                        </Label>
                        <Input
                          id="password"
                          type="password"
                          placeholder="Enter your password"
                          value={registrationData.password || ""}
                          onChange={(e) => setRegistrationData(prev => ({ ...prev, password: e.target.value }))}
                          className="h-12 text-base"
                          required
                        />
                        <div className="flex justify-end">
                          <Button
                            type="button"
                            variant="link"
                            className="p-0 h-auto text-xs text-muted-foreground hover:text-primary"
                            onClick={() => setIsForgotPassword(true)}
                          >
                            Forgot Password?
                          </Button>
                        </div>
                      </div>

                      <div className="flex gap-3">
                        <Button
                          type="button"
                          variant="outline"
                          className="flex-1"
                          onClick={() => {
                            setStep(1);
                            setRegistrationData(prev => ({ ...prev, password: "" }));
                          }}
                          disabled={isLoading}
                        >
                          Back
                        </Button>
                        <Button
                          type="submit"
                          className="flex-1 h-12"
                          disabled={isLoading || !registrationData.password || isLoginInProgress.current || (Date.now() - last429ErrorTime.current < COOLDOWN_AFTER_429_MS)}
                        >
                          {isLoading ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Logging in...
                            </>
                          ) : (
                            "Login"
                          )}
                        </Button>
                      </div>
                    </form>
                  ) : isForgotPassword ? (
                    // Forgot Password Flow
                    <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
                      <div className="text-center space-y-2 mb-4">
                        <h3 className="text-lg font-semibold">Reset Password</h3>
                        <p className="text-sm text-muted-foreground">
                          {forgotPasswordStep === 1
                            ? `Send OTP to ${input}`
                            : `Enter OTP sent to ${input}`}
                        </p>
                      </div>

                      {forgotPasswordStep === 1 && (
                        <div className="flex gap-3">
                          <Button
                            type="button"
                            variant="outline"
                            className="flex-1"
                            onClick={() => setIsForgotPassword(false)}
                            disabled={isLoading}
                          >
                            Cancel
                          </Button>
                          <Button
                            type="submit"
                            className="flex-1"
                            disabled={isLoading}
                          >
                            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Send OTP"}
                          </Button>
                        </div>
                      )}

                      {forgotPasswordStep === 2 && (
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="otp">Enter OTP</Label>
                            <Input
                              id="otp"
                              placeholder="6-digit OTP"
                              value={otp}
                              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                              maxLength={6}
                              className="text-center tracking-widest"
                              required
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="newPassword">New Password</Label>
                            <Input
                              id="newPassword"
                              type="password"
                              placeholder="New Password"
                              value={registrationData.password}
                              onChange={(e) => setRegistrationData(prev => ({ ...prev, password: e.target.value }))}
                              required
                              minLength={6}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="confirmPassword">Confirm Password</Label>
                            <Input
                              id="confirmPassword"
                              type="password"
                              placeholder="Confirm Password"
                              value={registrationData.confirmPassword}
                              onChange={(e) => setRegistrationData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                              required
                            />
                          </div>
                          <div className="flex gap-3">
                            <Button
                              type="button"
                              variant="outline"
                              className="flex-1"
                              onClick={() => {
                                setForgotPasswordStep(1);
                                setOtp("");
                              }}
                              disabled={isLoading}
                            >
                              Back
                            </Button>
                            <Button
                              type="submit"
                              className="flex-1"
                              disabled={isLoading}
                            >
                              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Reset Password"}
                            </Button>
                          </div>
                        </div>
                      )}
                    </form>
                  ) : (
                    // Initial Registration OTP Flow (existing code)
                    <form onSubmit={handleVerifyOTP} className="space-y-4">
                      <Alert className="bg-primary/5 border-primary/20">
                        <CheckCircle2 className="h-4 w-4 text-primary" />
                        <AlertDescription className="text-sm">
                          OTP sent to {inputType === 'email' ? input.trim() : input.replace(/\s/g, '')}
                        </AlertDescription>
                      </Alert>

                      <div className="space-y-2">
                        <Label htmlFor="otp" className="text-sm font-medium">
                          Enter 6-digit OTP
                        </Label>
                        <Input
                          id="otp"
                          type="text"
                          placeholder="000000"
                          value={otp}
                          onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                          className="h-12 text-base text-center text-2xl tracking-widest font-mono"
                          maxLength={6}
                          required
                        />
                      </div>

                      <div className="flex gap-3">
                        <Button
                          type="button"
                          variant="outline"
                          className="flex-1"
                          onClick={() => {
                            setStep(1);
                            setOtp("");
                          }}
                          disabled={isLoading}
                        >
                          Back
                        </Button>
                        <Button
                          type="submit"
                          className="flex-1 h-12"
                          disabled={isLoading || otp.length !== 6}
                        >
                          {isLoading ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Verifying...
                            </>
                          ) : (
                            "Verify OTP"
                          )}
                        </Button>
                      </div>

                      <Button
                        type="button"
                        variant="link"
                        className="w-full text-sm"
                        onClick={handleInitiate}
                        disabled={isLoading}
                      >
                        Resend OTP
                      </Button>
                    </form>
                  )}
                </div>
              )}

              {/* Step 3: Complete Registration (Signup only) */}
              {step === 3 && (
                <form onSubmit={handleCompleteRegistration} className="space-y-4">
                  <div className="text-center space-y-2 mb-4">
                    <h3 className="text-lg font-semibold">Complete Registration</h3>
                    <p className="text-sm text-muted-foreground">
                      Please provide your details to finish setting up your account.
                    </p>
                  </div>

                  <div className="space-y-4">
                    {/* Name Input */}
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name <span className="text-red-500">*</span></Label>
                      <Input
                        id="name"
                        placeholder="Enter your full name"
                        value={registrationData.name}
                        onChange={(e) => setRegistrationData(prev => ({ ...prev, name: e.target.value }))}
                        required
                      />
                    </div>

                    {/* Email Input (Conditionally ReadOnly) */}
                    <div className="space-y-2">
                      <Label htmlFor="reg-email">Email <span className="text-red-500">*</span></Label>
                      <Input
                        id="reg-email"
                        type="email"
                        placeholder="Enter your email"
                        value={inputType === 'email' ? input : registrationData.email}
                        onChange={(e) => setRegistrationData(prev => ({ ...prev, email: e.target.value }))}
                        readOnly={inputType === 'email'}
                        className={inputType === 'email' ? "bg-muted" : ""}
                        required
                      />
                    </div>

                    {/* Phone Input (Conditionally ReadOnly) */}
                    <div className="space-y-2">
                      <Label htmlFor="reg-phone">Phone Number <span className="text-red-500">*</span> (Required)</Label>
                      <Input
                        id="reg-phone"
                        type="tel"
                        placeholder="Enter your phone number"
                        value={inputType === 'phoneNumber' ? input : registrationData.phoneNumber}
                        onChange={(e) => {
                          setRegistrationData(prev => ({ ...prev, phoneNumber: e.target.value }));
                          // Clear phone error on change
                          if (errors.phoneNumber) setErrors(prev => ({ ...prev, phoneNumber: null }));
                        }}
                        onBlur={(e) => checkPhoneAvailability(e.target.value)}
                        readOnly={inputType === 'phoneNumber'}
                        className={inputType === 'phoneNumber' ? "bg-muted" : (errors.phoneNumber ? "border-red-500" : "")}
                        maxLength={10}
                        required
                      />
                      {errors.phoneNumber && (
                        <p className="text-xs text-red-500 font-medium">{errors.phoneNumber}</p>
                      )}
                    </div>

                    {/* Password Inputs */}
                    <div className="space-y-2">
                      <Label htmlFor="reg-password">Password <span className="text-red-500">*</span></Label>
                      <Input
                        id="reg-password"
                        type="password"
                        placeholder="Minimum 6 characters"
                        value={registrationData.password}
                        onChange={(e) => setRegistrationData(prev => ({ ...prev, password: e.target.value }))}
                        required
                        minLength={6}
                      />
                      <p className="text-xs text-muted-foreground">Password must be at least 6 characters</p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="reg-confirm-password">Confirm Password <span className="text-red-500">*</span></Label>
                      <Input
                        id="reg-confirm-password"
                        type="password"
                        placeholder="Re-enter your password"
                        value={registrationData.confirmPassword}
                        onChange={(e) => setRegistrationData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                        required
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      className="flex-1"
                      onClick={() => setStep(1)}
                      disabled={isLoading}
                    >
                      Back
                    </Button>
                    <Button
                      type="submit"
                      className="flex-1"
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Creating Account...
                        </>
                      ) : (
                        "Create Account"
                      )}
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Right Side - SVG Illustration */}
      <div className="hidden lg:flex flex-1 items-center justify-center p-8 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent">
        <div className="w-full h-full max-w-2xl">
          <CandidatePortalSVG />
        </div>
      </div>
    </div >
  );
};

export default Auth;