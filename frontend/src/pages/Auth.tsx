import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Mail, Lock, UserPlus, LogIn } from "lucide-react";

export default function Auth() {
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    if (isRegister) {
      const result = await signUp(email, password);
      if (result.error) setError(result.error);
      else setSuccess("Pendaftaran berhasil! Cek email untuk verifikasi akun.");
    } else {
      const result = await signIn(email, password);
      if (result.error) setError(result.error);
      else navigate("/markas");
    }
    setLoading(false);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 relative"
      style={{ background: "linear-gradient(180deg, hsl(28 50% 16%), hsl(28 45% 22%) 60%, hsl(38 60% 94%))" }}
    >
      {/* Stars */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full animate-sparkle"
            style={{
              width: Math.random() * 4 + 2 + "px",
              height: Math.random() * 4 + 2 + "px",
              background: "hsl(43 96% 80%)",
              top: Math.random() * 50 + "%",
              left: Math.random() * 100 + "%",
              animationDelay: Math.random() * 2 + "s",
              opacity: 0.6,
            }}
          />
        ))}
      </div>

      <div className="w-full max-w-md relative z-10 animate-slide-up">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🏰</div>
          <h1
            className="text-3xl font-black mb-2"
            style={{
              fontFamily: "Cinzel, serif",
              color: "hsl(43 96% 70%)",
              textShadow: "0 0 30px hsl(43 96% 50% / 0.4)",
            }}
          >
            {isRegister ? "Daftar Akun Baru" : "Masuk ke Markas"}
          </h1>
          <p className="text-sm" style={{ color: "hsl(43 40% 65%)" }}>
            {isRegister
              ? "Buat akun untuk menyimpan data permanen di Cloud ☁️"
              : "Lanjutkan petualanganmu, Guru! 🧙‍♂️"}
          </p>
        </div>

        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl p-6 border-2 space-y-4"
          style={{
            background: "linear-gradient(160deg, hsl(28 40% 20%), hsl(28 35% 25%))",
            borderColor: "hsl(43 96% 50% / 0.3)",
          }}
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
              style={{
                background: "hsl(28 30% 15%)",
                border: "2px solid hsl(43 96% 50% / 0.3)",
                color: "hsl(43 96% 85%)",
                // @ts-ignore
                "--tw-ring-color": "hsl(43 96% 50% / 0.4)",
              }}
              placeholder="guru@sekolah.com"
            />
          </div>

          <div>
            <label className="text-xs font-bold mb-1 flex items-center gap-1" style={{ color: "hsl(43 96% 70%)" }}>
              <Lock className="w-3.5 h-3.5" /> Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full rounded-xl px-4 py-3 text-sm font-semibold outline-none transition-all focus:ring-2"
              style={{
                background: "hsl(28 30% 15%)",
                border: "2px solid hsl(43 96% 50% / 0.3)",
                color: "hsl(43 96% 85%)",
              }}
              placeholder="Minimal 6 karakter"
            />
          </div>

          {error && (
            <div
              className="rounded-xl px-4 py-2 text-sm font-bold"
              style={{
                background: "hsl(0 80% 55% / 0.15)",
                border: "1px solid hsl(0 80% 55% / 0.3)",
                color: "hsl(0 80% 70%)",
              }}
            >
              ⚠️ {error}
            </div>
          )}
          {success && (
            <div
              className="rounded-xl px-4 py-2 text-sm font-bold"
              style={{
                background: "hsl(148 60% 38% / 0.15)",
                border: "1px solid hsl(148 60% 38% / 0.3)",
                color: "hsl(148 60% 70%)",
              }}
            >
              ✅ {success}
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-gold w-full text-base py-3 flex items-center justify-center gap-2">
            {loading ? (
              "⏳ Memproses..."
            ) : isRegister ? (
              <>
                <UserPlus className="w-5 h-5" /> Daftar Sekarang
              </>
            ) : (
              <>
                <LogIn className="w-5 h-5" /> Masuk
              </>
            )}
          </button>

          <div className="text-center space-y-2">
            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setError("");
                setSuccess("");
              }}
              className="text-sm font-bold transition-colors hover:underline block mx-auto"
              style={{ color: "hsl(43 96% 60%)" }}
            >
              {isRegister ? "Sudah punya akun? Masuk" : "Belum punya akun? Daftar"}
            </button>
            {!isRegister && (
              <button
                type="button"
                onClick={() => navigate("/forgot-password")}
                className="text-xs transition-colors hover:underline block mx-auto"
                style={{ color: "hsl(43 40% 55%)" }}
              >
                Lupa password?
              </button>
            )}
          </div>
        </form>

        {/* Back */}
        <div className="text-center mt-6">
          <button
            onClick={() => navigate("/")}
            className="inline-flex items-center gap-2 px-8 py-3 rounded-xl text-base font-black tracking-wide transition-all hover:scale-105 active:scale-95"
            style={{
              background: "linear-gradient(135deg, hsl(28 50% 28%), hsl(28 40% 18%))",
              border: "2px solid hsl(43 96% 50% / 0.6)",
              color: "hsl(43 96% 80%)",
              boxShadow: "0 4px 20px hsl(43 96% 50% / 0.25), inset 0 1px 0 hsl(43 96% 80% / 0.2)",
              textShadow: "0 0 12px hsl(43 96% 50% / 0.4)",
            }}
          >
            🏠 Kembali ke Beranda
          </button>
        </div>
      </div>
    </div>
  );
}
