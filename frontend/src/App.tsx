import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { XPProvider } from "@/context/XPContext";
import { GameDataProvider } from "@/context/GameDataContext";
import { HolidayProvider, useHoliday } from "@/context/HolidayContext";
import Navigation from "@/components/Navigation";
import BgmToggle from "@/components/BgmToggle";
import { toast } from "@/hooks/use-toast";
import { useEffect } from "react";
import Home from "./pages/Home";
import Auth from "./pages/Auth";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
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

function SundayGuard({ children }: { children: React.ReactNode }) {
  const { isOffDay, offDayLabel } = useHoliday();
  useEffect(() => {
    if (isOffDay) {
      toast({ title: offDayLabel || "🌙 Libur Istirahat", description: "Misi tidak tersedia hari ini. Istirahat dulu, Petualang!" });
    }
  }, [isOffDay, offDayLabel]);
  return isOffDay ? <Navigate to="/markas" replace /> : <>{children}</>;
}

function AppLayout() {
  const location = useLocation();
  const hideNav = location.pathname === "/penutup" || location.pathname === "/auth" || location.pathname === "/forgot-password" || location.pathname === "/reset-password";

  return (
    <div className="min-h-screen flex flex-col">
      {!hideNav && <Navigation />}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/panduan" element={<Guide />} />
          <Route path="/markas" element={<Dashboard />} />
          <Route path="/absensi" element={<SundayGuard><ActivityA /></SundayGuard>} />
          <Route path="/piket" element={<SundayGuard><ActivityB /></SundayGuard>} />
          <Route path="/quest" element={<SundayGuard><ActivityC /></SundayGuard>} />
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
      <AuthProvider>
        <GameDataProvider>
          <XPProvider>
            <HolidayProvider>
              <Toaster />
              <Sonner />
              <BrowserRouter>
                <AppLayout />
              </BrowserRouter>
            </HolidayProvider>
          </XPProvider>
        </GameDataProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
