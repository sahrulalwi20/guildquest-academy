import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { Mail, ArrowLeft, Send } from "lucide-react";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) {
      setError(error.message);
    } else {
      setSent(true);
    }
    setLoading(false);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 relative"
      style={{ background: "linear-gradient(180deg, hsl(28 50% 16%), hsl(28 45% 22%) 60%, hsl(38 60% 94%))" }}
    >
      <div className="w-full max-w-md relative z-10 animate-slide-up">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🔑</div>
          <h1
            className="text-3xl font-black mb-2"
            style={{ fontFamily: "Cinzel, serif", color: "hsl(43 96% 70%)", textShadow: "0 0 30px hsl(43 96% 50% / 0.4)" }}
          >
            Lupa Password
          </h1>
          <p className="text-sm" style={{ color: "hsl(43 40% 65%)" }}>
            Masukkan email akunmu, kami akan mengirim tautan reset password 📧
          </p>
        </div>

        {sent ? (
          <div
            className="rounded-2xl p-6 border-2 text-center space-y-4"
            style={{ background: "linear-gradient(160deg, hsl(28 40% 20%), hsl(28 35% 25%))", borderColor: "hsl(43 96% 50% / 0.3)" }}
          >
            <div className="text-4xl">✉️</div>
            <p className="text-sm font-bold" style={{ color: "hsl(148 60% 70%)" }}>
              Email reset password telah dikirim!
            </p>
            <p className="text-xs" style={{ color: "hsl(43 40% 65%)" }}>
              Cek inbox (dan folder spam) di <strong style={{ color: "hsl(43 96% 70%)" }}>{email}</strong>, lalu klik tautan untuk mengatur password baru.
            </p>
            <button
              onClick={() => navigate("/auth")}
              className="btn-gold w-full text-sm py-3 flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" /> Kembali ke Login
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl p-6 border-2 space-y-4"
            style={{ background: "linear-gradient(160deg, hsl(28 40% 20%), hsl(28 35% 25%))", borderColor: "hsl(43 96% 50% / 0.3)" }}
          >
            <div>
              <label className="text-xs font-bold mb-1 flex items-center gap-1" style={{ color: "hsl(43 96% 70%)" }}>
                <Mail className="w-3.5 h-3.5" /> Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-xl px-4 py-3 text-sm font-semibold outline-none transition-all focus:ring-2"
                style={{ background: "hsl(28 30% 15%)", border: "2px solid hsl(43 96% 50% / 0.3)", color: "hsl(43 96% 85%)" }}
                placeholder="guru@sekolah.com"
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
              {loading ? "⏳ Mengirim..." : <><Send className="w-5 h-5" /> Kirim Tautan Reset</>}
            </button>
          </form>
        )}

        <div className="text-center mt-4">
          <button onClick={() => navigate("/auth")} className="text-sm font-bold" style={{ color: "hsl(43 40% 60%)" }}>
            ← Kembali ke Login
          </button>
        </div>
      </div>
    </div>
  );
}
