import { createContext, useContext, useState, useEffect } from "react";

const CreditsContext = createContext();

export const useCredits = () => {
  const context = useContext(CreditsContext);
  if (!context) {
    throw new Error("useCredits must be used within CreditsProvider");
  }
  return context;
};

export const CreditsProvider = ({ children }) => {
  const [credits, setCredits] = useState(() => {
    const saved = localStorage.getItem("userCredits");
    return saved ? parseInt(saved) : 25;
  });

  useEffect(() => {
    localStorage.setItem("userCredits", credits.toString());
  }, [credits]);

  const deductCredits = (amount) => {
    if (credits >= amount) {
      setCredits(prev => prev - amount);
      return true;
    }
    return false;
  };

  const addCredits = (amount) => {
    setCredits(prev => prev + amount);
  };

  return (
    <CreditsContext.Provider value={{ credits, deductCredits, addCredits }}>
      {children}
    </CreditsContext.Provider>
  );
};
