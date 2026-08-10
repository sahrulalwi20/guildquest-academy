import { Link, useLocation, useNavigate } from "react-router-dom";
import { Home, BookOpen, User, Shield, Coins, LogOut, Cloud, CloudOff, Settings } from "lucide-react";
import { useXP } from "@/context/XPContext";
import { useAuth } from "@/context/AuthContext";
import logo from "@/assets/logo.png";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";

const markasNavItems = [
  { to: "/panduan", label: "Panduan", icon: BookOpen },
  { to: "/admin", label: "Admin", icon: Settings },
];

const adminNavItems = [
  { to: "/panduan", label: "Panduan", icon: BookOpen },
  { to: "/admin", label: "Admin", icon: Settings },
  { to: "/markas", label: "Markas Utama", icon: Home },
];

export default function Navigation() {
  const location = useLocation();
  const navigate = useNavigate();
  const { level, gold, totalXP } = useXP();
  const { authMode, user, signOut } = useAuth();

  // "Sudah masuk" = terdaftar (authenticated) atau sudah mulai sebagai tamu.
  const hasStarted =
    authMode === "authenticated" ||
    (typeof window !== "undefined" && localStorage.getItem("lore_seen") === "1");

  // Saat sudah masuk, tombol Home mengarah ke Markas Utama; jika belum, ke Beranda/Login.
  const homeNavItems = [
    hasStarted
      ? { to: "/markas", label: "Markas Utama", icon: Home }
      : { to: "/", label: "Beranda", icon: Home },
    { to: "/panduan", label: "Panduan", icon: BookOpen },
    { to: "/kreator", label: "Kreator", icon: User },
  ];

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <>
      {/* Header bar */}
      <nav className="sticky top-0 z-50 border-b-2" style={{ background: "linear-gradient(90deg, hsl(28 50% 20%), hsl(28 45% 28%))", borderColor: "hsl(43 96% 50%)" }}>
        <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <img src={logo} alt="Class of Guild" className="w-10 h-10 object-contain" />
            <span className="font-bold text-lg leading-tight hidden sm:block" style={{ fontFamily: "Cinzel, serif", color: "hsl(43 96% 50%)" }}>
              Class of Guild
            </span>
          </Link>

          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="flex items-center gap-1 px-2 py-1 rounded-full" style={{ background: "hsl(43 96% 50% / 0.15)", color: "hsl(43 96% 70%)" }}>
              <Shield className="w-3.5 h-3.5" /> Lv.{level}
            </span>
            <span className="flex items-center gap-1 px-2 py-1 rounded-full" style={{ background: "hsl(148 60% 38% / 0.15)", color: "hsl(148 60% 60%)" }}>
              ⚡ {totalXP} XP
            </span>
            <span className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-full" style={{ background: "hsl(43 96% 50% / 0.15)", color: "hsl(43 96% 70%)" }}>
              <Coins className="w-3.5 h-3.5" /> {gold}
            </span>

            {/* Auth indicator */}
            {authMode === "authenticated" ? (
              <Tooltip delayDuration={100}>
                <TooltipTrigger asChild>
                  <button
                    onClick={handleSignOut}
                    className="flex items-center gap-1 px-2 py-1 rounded-full transition-all hover:opacity-80"
                    style={{ background: "hsl(148 60% 38% / 0.2)", color: "hsl(148 60% 65%)" }}
                  >
                    <Cloud className="w-3.5 h-3.5" />
                    <LogOut className="w-3 h-3" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="text-xs">
                  ☁️ {user?.email} — Klik untuk keluar
                </TooltipContent>
              </Tooltip>
            ) : (
              <Link
                to="/auth"
                className="flex items-center gap-1 px-2 py-1 rounded-full transition-all hover:opacity-80"
                style={{ background: "hsl(0 80% 55% / 0.2)", color: "hsl(43 96% 70%)" }}
              >
                <CloudOff className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Tamu</span>
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Floating vertical nav buttons */}
      {["/", "/panduan", "/kreator", "/admin", "/markas"].includes(location.pathname) && (
        <div className="fixed top-20 right-4 z-50 flex flex-col gap-2">
          {(location.pathname === "/admin"
            ? adminNavItems
            : location.pathname === "/markas"
            ? markasNavItems
            : homeNavItems
          ).map(({ to, label, icon: Icon }) => {
            const isActive = location.pathname === to;
            return (
              <Tooltip key={to} delayDuration={100}>
                <TooltipTrigger asChild>
                  <Link
                    to={to}
                    className="w-11 h-11 rounded-full flex items-center justify-center shadow-lg transition-all duration-200 hover:scale-110"
                    style={{
                      background: isActive
                        ? "linear-gradient(135deg, hsl(43 96% 50%), hsl(43 96% 40%))"
                        : "linear-gradient(135deg, hsl(28 50% 22%), hsl(28 45% 30%))",
                      border: `2px solid ${isActive ? "hsl(43 96% 60%)" : "hsl(43 96% 50% / 0.4)"}`,
                      color: isActive ? "hsl(28 50% 15%)" : "hsl(43 96% 70%)",
                      boxShadow: isActive
                        ? "0 4px 15px hsl(43 96% 50% / 0.4)"
                        : "0 4px 12px hsl(0 0% 0% / 0.3)",
                    }}
                  >
                    <Icon className="w-5 h-5" />
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="left" className="font-bold text-sm" style={{ fontFamily: "Cinzel, serif" }}>
                  {label}
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>
      )}
    </>
  );
}
