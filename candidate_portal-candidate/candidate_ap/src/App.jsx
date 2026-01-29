import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";

// Pages from features
import Auth from "./features/auth/pages/Auth";
import Home from "./features/dashboard/pages/Home";
import Jobs from "./features/jobs/pages/Jobs";
import JobsSwipe from "./pages/JobsSwipe"; // TODO: Move to features/jobs/pages
import Learn from "./features/learn/pages/Learn";
import CoursePlayer from "./features/learn/pages/CoursePlayer";
import Verify from "./features/verification/pages/Verify";
import Profile from "./features/profile/pages/Profile";
import Applications from "./pages/Applications"; // TODO: Move to features/jobs/pages
import Orders from "./pages/Orders"; // TODO: Move to features/profile/pages
import Notifications from "./pages/Notifications"; // TODO: Move to features/profile/pages
import Settings from "./pages/Settings"; // TODO: Move to features/profile/pages

// Other pages
import Me from "./pages/Me"; // TODO: Move to features/profile/pages
import ResumeScore from "./pages/ResumeScore";
import DigitalCV from "./pages/DigitalCV";
import ExamRedirect from "./pages/ExamRedirect";
import FakeOfferDetection from "./pages/FakeOfferDetection";
import MockExam from "./pages/MockExam";
import NotFound from "./pages/NotFound";
import ViewIdentificationDetails from "./pages/ViewIdentificationDetails";
import ViewPersonalDetails from "./pages/ViewPersonalDetails";
import ViewEducationDetails from "./pages/ViewEducationDetails";
import ViewExperienceDetails from "./pages/ViewExperienceDetails";
import ViewEmergencyDetails from "./pages/ViewEmergencyDetails";
import ViewCriminalDetails from "./pages/ViewCriminalDetails";
import VerificationPayment from "./pages/VerificationPayment";
import VerificationThankYou from "./pages/VerificationThankYou";
import SelfFillingPortal from "./pages/SelfFillingPortal";
import PANVerification from "./pages/PANVerification";
import AadharVerification from "./pages/AadharVerification";
import PersonalDetailsForm from "./pages/PersonalDetailsForm";
import UploadFiles from "./pages/UploadFiles";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/auth" element={<Auth />} />
            <Route path="/digital-cv/:username" element={<DigitalCV />} />
            <Route path="/fake-offer-detection" element={<FakeOfferDetection />} />

            <Route element={<ProtectedRoute />}>
              <Route element={<Layout />}>
                <Route path="/" element={<Home />} />
                <Route path="/home" element={<Home />} />
                <Route path="/jobs" element={<Jobs />} />
                <Route path="/jobs/swipe" element={<JobsSwipe />} />
                <Route path="/learn" element={<Learn />} />
                <Route path="/learn/:id" element={<CoursePlayer />} />
                <Route path="/verify" element={<Verify />} />
                <Route path="/verify/payment" element={<VerificationPayment />} />
                <Route path="/verify/thank-you" element={<VerificationThankYou />} />
                <Route path="/verify/fill-details" element={<SelfFillingPortal />} />
                <Route path="/verify/fill-details/pan" element={<PANVerification />} />
                <Route path="/verify/fill-details/aadhar" element={<AadharVerification />} />
                <Route path="/verify/fill-details/personal" element={<PersonalDetailsForm />} />
                <Route path="/verify/fill-details/upload" element={<UploadFiles />} />
                <Route path="/me" element={<Me />} />
                <Route path="/me/profile" element={<Profile />} />
                <Route path="/me/applications" element={<Applications />} />
                <Route path="/me/orders" element={<Orders />} />
                <Route path="/me/notifications" element={<Notifications />} />
                <Route path="/me/settings" element={<Settings />} />
                <Route path="/me/resume-score" element={<ResumeScore />} />
                <Route path="/verify/view/identification" element={<ViewIdentificationDetails />} />
                <Route path="/verify/view/personal" element={<ViewPersonalDetails />} />
                <Route path="/verify/view/education" element={<ViewEducationDetails />} />
                <Route path="/verify/view/experience" element={<ViewExperienceDetails />} />
                <Route path="/verify/view/emergency" element={<ViewEmergencyDetails />} />
                <Route path="/verify/view/criminal" element={<ViewCriminalDetails />} />
              </Route>
            </Route>

            <Route path="/redirect/exam" element={<ExamRedirect />} />
            <Route path="/mock-exam" element={<MockExam />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
