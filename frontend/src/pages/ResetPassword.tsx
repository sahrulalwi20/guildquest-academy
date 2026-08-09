import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { Lock, CheckCircle } from "lucide-react";

export default function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isRecovery, setIsRecovery] = useState(false);

  useEffect(() => {
    // Listen for PASSWORD_RECOVERY event from the auth redirect
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setIsRecovery(true);
      }
    });

    // Also check URL hash for recovery token
    const hash = window.location.hash;
    if (hash.includes("type=recovery")) {
      setIsRecovery(true);
    }

    return () => subscription.unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Password minimal 6 karakter.");
      return;
    }
    if (password !== confirm) {
      setError("Password tidak cocok.");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      setError(error.message);
    } else {
      setSuccess(true);
      setTimeout(() => navigate("/markas"), 2000);
    }
    setLoading(false);
  };

  if (!isRecovery && !success) {
    return (
      <div
        className="min-h-screen flex items-center justify-center px-4"
        style={{ background: "linear-gradient(180deg, hsl(28 50% 16%), hsl(28 45% 22%) 60%, hsl(38 60% 94%))" }}
      >
        <div className="text-center space-y-4 animate-slide-up">
          <div className="text-5xl">⏳</div>
          <p className="text-sm font-bold" style={{ color: "hsl(43 96% 70%)" }}>
            Menunggu verifikasi tautan reset...
          </p>
          <p className="text-xs" style={{ color: "hsl(43 40% 65%)" }}>
            Jika kamu membuka halaman ini secara langsung, silakan gunakan tautan dari email reset password.
          </p>
          <button onClick={() => navigate("/auth")} className="btn-gold text-sm py-2 px-6">
            Kembali ke Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ background: "linear-gradient(180deg, hsl(28 50% 16%), hsl(28 45% 22%) 60%, hsl(38 60% 94%))" }}
    >
      <div className="w-full max-w-md relative z-10 animate-slide-up">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🛡️</div>
          <h1
            className="text-3xl font-black mb-2"
            style={{ fontFamily: "Cinzel, serif", color: "hsl(43 96% 70%)", textShadow: "0 0 30px hsl(43 96% 50% / 0.4)" }}
          >
            Atur Password Baru
          </h1>
        </div>

        {success ? (
          <div
            className="rounded-2xl p-6 border-2 text-center space-y-4"
            style={{ background: "linear-gradient(160deg, hsl(28 40% 20%), hsl(28 35% 25%))", borderColor: "hsl(43 96% 50% / 0.3)" }}
          >
            <CheckCircle className="w-12 h-12 mx-auto" style={{ color: "hsl(148 60% 50%)" }} />
            <p className="text-sm font-bold" style={{ color: "hsl(148 60% 70%)" }}>
              Password berhasil diubah! ✨
            </p>
            <p className="text-xs" style={{ color: "hsl(43 40% 65%)" }}>
              Mengalihkan ke Markas...
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl p-6 border-2 space-y-4"
            style={{ background: "linear-gradient(160deg, hsl(28 40% 20%), hsl(28 35% 25%))", borderColor: "hsl(43 96% 50% / 0.3)" }}
          >
            <div>
              <label className="text-xs font-bold mb-1 flex items-center gap-1" style={{ color: "hsl(43 96% 70%)" }}>
                <Lock className="w-3.5 h-3.5" /> Password Baru
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="w-full rounded-xl px-4 py-3 text-sm font-semibold outline-none transition-all focus:ring-2"
                style={{ background: "hsl(28 30% 15%)", border: "2px solid hsl(43 96% 50% / 0.3)", color: "hsl(43 96% 85%)" }}
                placeholder="Minimal 6 karakter"
              />
            </div>

            <div>
              <label className="text-xs font-bold mb-1 flex items-center gap-1" style={{ color: "hsl(43 96% 70%)" }}>
                <Lock className="w-3.5 h-3.5" /> Konfirmasi Password
              </label>
              <input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
                minLength={6}
                className="w-full rounded-xl px-4 py-3 text-sm font-semibold outline-none transition-all focus:ring-2"
                style={{ background: "hsl(28 30% 15%)", border: "2px solid hsl(43 96% 50% / 0.3)", color: "hsl(43 96% 85%)" }}
                placeholder="Ulangi password baru"
              />
            </div>

            {error && (
              <div
                className="rounded-xl px-4 py-2 text-sm font-bold"
                style={{ background: "hsl(0 80% 55% / 0.15)", border: "1px solid hsl(0 80% 55% / 0.3)", color: "hsl(0 80% 70%)" }}
              >
                ⚠️ {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-gold w-full text-base py-3 flex items-center justify-center gap-2">
              {loading ? "⏳ Menyimpan..." : "💾 Simpan Password Baru"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
