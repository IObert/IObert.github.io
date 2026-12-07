import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, StaticRouter, Routes, Route } from "react-router-dom";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { useMidnightMode, displayConsoleArt } from "@/hooks/useEasterEggs";
import { useEffect } from "react";
import { installConsoleShell } from "@/lib/consoleShell";
import Home from "./pages/Home";
import Speaking from "./pages/Speaking";
import Writing from "./pages/Writing";
import Coding from "./pages/Coding";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function AppContent() {
  useMidnightMode();

  useEffect(() => {
    // Display console art on mount, and the terminal commands it mentions
    displayConsoleArt();
    installConsoleShell();
  }, []);

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/speaking" element={<Speaking />} />
      <Route path="/writing" element={<Writing />} />
      <Route path="/coding" element={<Coding />} />
      {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

interface AppProps {
  /** Render for this URL without a browser (used by the prerenderer). */
  location?: string;
}

const App = ({ location }: AppProps) => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        {location === undefined ? (
          <BrowserRouter>
            <AppContent />
          </BrowserRouter>
        ) : (
          <StaticRouter location={location}>
            <AppContent />
          </StaticRouter>
        )}
      </TooltipProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
