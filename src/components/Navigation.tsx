import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Shield, Home, BookOpen, Castle, Users, Sparkles, ScrollText, User, Heart, Menu, X, Sword, GraduationCap, Coins } from "lucide-react";
import { useXP } from "@/context/XPContext";

const navItems = [
  { to: "/", label: "Beranda", icon: Home },
  { to: "/panduan", label: "Panduan", icon: BookOpen },
  { to: "/markas", label: "Markas", icon: Castle },
  { to: "/absensi", label: "Absensi", icon: Users },
  { to: "/piket", label: "Piket", icon: Sparkles },
  { to: "/quest", label: "Quest", icon: ScrollText },
  { to: "/kreator", label: "Kreator", icon: User },
  { to: "/penutup", label: "Penutup", icon: Heart },
  { to: "/admin", label: "Admin", icon: GraduationCap },
];

export default function Navigation() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const { level, gold, totalXP } = useXP();

  return (
    <nav className="sticky top-0 z-50 border-b-2" style={{ background: "linear-gradient(90deg, hsl(28 50% 20%), hsl(28 45% 28%))", borderColor: "hsl(43 96% 50%)" }}>
      <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="relative">
            <Shield className="w-8 h-8" style={{ color: "hsl(43 96% 50%)" }} />
            <Sword className="w-4 h-4 absolute -bottom-1 -right-1" style={{ color: "hsl(148 60% 38%)" }} />
          </div>
          <span className="font-bold text-lg leading-tight hidden sm:block" style={{ fontFamily: "Cinzel, serif", color: "hsl(43 96% 50%)" }}>
            Guild Kelas
          </span>
        </Link>

        {/* Status bar */}
        <div className="hidden sm:flex items-center gap-3 text-xs font-bold">
          <span className="flex items-center gap-1 px-2 py-1 rounded-full" style={{ background: "hsl(43 96% 50% / 0.15)", color: "hsl(43 96% 70%)" }}>
            <Shield className="w-3.5 h-3.5" /> Lv.{level}
          </span>
          <span className="flex items-center gap-1 px-2 py-1 rounded-full" style={{ background: "hsl(148 60% 38% / 0.15)", color: "hsl(148 60% 60%)" }}>
            ⚡ {totalXP} XP
          </span>
          <span className="flex items-center gap-1 px-2 py-1 rounded-full" style={{ background: "hsl(43 96% 50% / 0.15)", color: "hsl(43 96% 70%)" }}>
            <Coins className="w-3.5 h-3.5" /> {gold}
          </span>
        </div>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to}
              className={`nav-link text-xs ${location.pathname === to ? "active" : "text-amber-100"}`}>
              <Icon className="w-3.5 h-3.5" />
              {label}
            </Link>
          ))}
        </div>

        {/* Mobile hamburger */}
        <button className="md:hidden p-2 rounded-xl transition-colors" style={{ color: "hsl(43 96% 50%)" }}
          onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t-2 px-4 py-3" style={{ background: "hsl(28 50% 18%)", borderColor: "hsl(43 96% 50% / 0.4)" }}>
          {/* Mobile status */}
          <div className="flex items-center justify-center gap-3 mb-3 text-xs font-bold">
            <span className="flex items-center gap-1 px-2 py-1 rounded-full" style={{ background: "hsl(43 96% 50% / 0.15)", color: "hsl(43 96% 70%)" }}>
              Lv.{level}
            </span>
            <span style={{ color: "hsl(148 60% 60%)" }}>⚡{totalXP} XP</span>
            <span className="flex items-center gap-1" style={{ color: "hsl(43 96% 70%)" }}>
              <Coins className="w-3 h-3" />{gold}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 animate-slide-up">
            {navItems.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to} onClick={() => setMenuOpen(false)}
                className={`nav-link justify-center text-xs ${location.pathname === to ? "active" : "text-amber-100"}`}>
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
