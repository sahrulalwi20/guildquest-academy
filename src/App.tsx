import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { XPProvider } from "@/context/XPContext";
import { GameDataProvider } from "@/context/GameDataContext";
import Navigation from "@/components/Navigation";
import BgmToggle from "@/components/BgmToggle";
import Home from "./pages/Home";
import Guide from "./pages/Guide";
import Dashboard from "./pages/Dashboard";
import ActivityA from "./pages/ActivityA";
import ActivityB from "./pages/ActivityB";
import ActivityC from "./pages/ActivityC";
import Profile from "./pages/Profile";
import Closing from "./pages/Closing";
import Admin from "./pages/Admin";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function AppLayout() {
  const location = useLocation();
  const hideNav = location.pathname === "/penutup";

  return (
    <div className="min-h-screen flex flex-col">
      {!hideNav && <Navigation />}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/panduan" element={<Guide />} />
          <Route path="/markas" element={<Dashboard />} />
          <Route path="/absensi" element={<ActivityA />} />
          <Route path="/piket" element={<ActivityB />} />
          <Route path="/quest" element={<ActivityC />} />
          <Route path="/kreator" element={<Profile />} />
          <Route path="/penutup" element={<Closing />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <BgmToggle />
    </div>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <GameDataProvider>
        <XPProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AppLayout />
          </BrowserRouter>
        </XPProvider>
      </GameDataProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
