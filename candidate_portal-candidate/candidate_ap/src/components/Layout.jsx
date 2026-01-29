import { Outlet, useLocation } from "react-router-dom";
import { useEffect } from "react";
import BottomNav from "./BottomNav";
import DesktopNav from "./DesktopNav";

const Layout = () => {
  const location = useLocation();

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    // Also scroll the main content container if it exists
    const mainContainer = document.querySelector('main');
    if (mainContainer) {
      mainContainer.scrollTop = 0;
    }
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-background">
      <DesktopNav />
      <div className="pb-16 md:pb-0 overflow-x-hidden">
        <Outlet />
      </div>
      <BottomNav />
    </div>
  );
};

export default Layout;
