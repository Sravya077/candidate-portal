import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

const ProtectedRoute = () => {
  const { auth } = useAuth();

  if (!auth.isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  // No onboarding redirect - go directly to dashboard
  return <Outlet />;
};

export default ProtectedRoute;
