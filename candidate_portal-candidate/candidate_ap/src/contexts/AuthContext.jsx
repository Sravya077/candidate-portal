import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(() => {
    const stored = localStorage.getItem("auth");
    return stored ? JSON.parse(stored) : {
      isAuthenticated: false,
      profileCompleted: false,
      user: null
    };
  });

  const [verify, setVerify] = useState({
    status: "not_started",
    sections: {
      identification: "incomplete",
      personal: "incomplete",
      educational: "incomplete",
      experience: "incomplete",
      emergency: "incomplete",
      criminal: "incomplete"
    },
    digitalCVUsername: null
  });

  useEffect(() => {
    localStorage.setItem("auth", JSON.stringify(auth));
  }, [auth]);

  // Verification state is now driven by backend; no localStorage sync

  const login = (userData) => {
    setAuth({
      isAuthenticated: true,
      profileCompleted: userData.profileCompleted || false,
      user: userData
    });
  };

  const logout = () => {
    setAuth({
      isAuthenticated: false,
      profileCompleted: false,
      user: null
    });
    localStorage.removeItem("auth");
  };

  const completeProfile = (profileData) => {
    setAuth(prev => ({
      ...prev,
      profileCompleted: true,
      user: { ...prev.user, ...profileData }
    }));
  };

  const updateVerifyStatus = (updates) => {
    setVerify(prev => ({ ...prev, ...updates }));
  };

  return (
    <AuthContext.Provider value={{ 
      auth, 
      verify,
      login, 
      logout, 
      completeProfile,
      updateVerifyStatus
    }}>
      {children}
    </AuthContext.Provider>
  );
};
