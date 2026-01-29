import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import store from "./store/index.js";
import App from "./App.jsx";
import "./index.css";
import { CreditsProvider } from "./contexts/CreditsContext";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      refetchOnMount: false, // Prevent duplicate calls on mount
      retry: (failureCount, error) => {
        // Don't retry on 429 errors - too many requests
        if (error?.response?.status === 429) {
          return false;
        }
        // Don't retry on 401 errors - let axios interceptor handle token refresh
        if (error?.response?.status === 401) {
          return false;
        }
        // No retries by default to prevent duplicate calls
        return false;
      },
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <QueryClientProvider client={queryClient}>
      <CreditsProvider>
        <App />
      </CreditsProvider>
    </QueryClientProvider>
  </Provider>
);
