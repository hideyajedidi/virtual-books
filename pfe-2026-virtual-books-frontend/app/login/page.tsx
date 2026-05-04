"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { API } from "@/lib/auth";
import { Roboto, Roboto_Slab } from "next/font/google";

const roboto = Roboto({ subsets: ["latin"], weight: ["400", "600", "700"] });
const robotoSlab = Roboto_Slab({ subsets: ["latin"], weight: ["400", "700"] });

const ROLES = [
  { key: "admin",      label: "Administrateur", arabic: "مدير",      color: "#3d1f6e" },
  { key: "enseignant", label: "Enseignant",      arabic: "معلم",      color: "#3d1f6e" },
  { key: "parent",     label: "Parent",          arabic: "ولي الأمر", color: "#3d1f6e" },
];

export default function LoginPage() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);
  const [focusEmail, setFocusEmail]     = useState(false);
  const [focusPassword, setFocusPassword] = useState(false);
  const [hoverBtn, setHoverBtn] = useState(false);

  const activeRole = ROLES.find(r => r.key === selectedRole);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedRole) { setError("Veuillez sélectionner un type de compte."); return; }
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Identifiants invalides");
      if (data.user.role !== selectedRole) throw new Error("Ce compte ne correspond pas au type sélectionné.");
      localStorage.setItem("token", data.access_token);
      localStorage.setItem("user", JSON.stringify(data.user));
      if (data.user.role === "admin")          router.push("/dashboard/admin");
      else if (data.user.role === "enseignant") router.push("/dashboard/enseignant");
      else                                      router.push("/dashboard/parent");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Roboto:wght@400;600;700&family=Roboto+Slab:wght@400;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #f0edf8; }
        .login-input {
          width: 100%; padding: 10px 14px;
          border: 1px solid #7a7a7a; border-radius: 4px;
          font-family: 'Roboto', sans-serif; font-size: 0.95rem;
          color: #3d1f6e; background: #fff; outline: none;
          transition: border-color 0.2s;
        }
        .login-input:focus { border-color: #3d1f6e; }
        .login-input::placeholder { color: #7a7a7a; }
        .login-btn {
          width: 100%; padding: 12px;
          background: #3d1f6e; color: #fff;
          font-family: 'Roboto', sans-serif; font-weight: 600;
          font-size: 1rem; border: none; border-radius: 4px;
          cursor: pointer; transition: background 0.2s;
        }
        .login-btn:hover:not(:disabled) { background: #f5c842; color: #3d1f6e; }
        .login-btn:disabled { background: #aaa; cursor: not-allowed; }
        .role-btn {
          flex: 1; padding: 12px 8px;
          border: 1.5px solid #e0e0e0; border-radius: 4px;
          background: #fff; color: #54595f;
          font-family: 'Roboto', sans-serif; font-weight: 600;
          font-size: 0.82rem; cursor: pointer;
          transition: all 0.18s; display: flex;
          flex-direction: column; align-items: center; gap: 5px;
        }
        .role-btn.active { border-color: #3d1f6e; background: #3d1f6e; color: #fff; }
        .role-btn:hover:not(.active) { border-color: #f5c842; color: #3d1f6e; background: #fffbea; }
        @media (max-width: 767px) {
          .login-card { margin: 0 !important; padding: 16px !important; width: 100% !important; border-radius: 0 !important; box-shadow: none !important; }
          .login-wrap { align-items: flex-start !important; padding: 0 !important; }
        }
      `}</style>

      <main className="login-wrap" style={{
        minHeight: "100vh", background: "#f0edf8",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: "24px 16px", fontFamily: "'Roboto', sans-serif",
      }}>
        <div className="login-card" style={{
          background: "#ffffff",
          boxShadow: "6px 6px 9px rgba(0,0,0,0.2)",
          borderRadius: 4, padding: 40,
          width: "100%", maxWidth: 440,
        }}>

          {/* Logo + Title */}
          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <div style={{ fontSize: "2.8rem", marginBottom: 12 }}></div>
            <h1 style={{
              fontFamily: "'Roboto Slab', serif", fontWeight: 400,
              color: "#3d1f6e", fontSize: "1.7rem", marginBottom: 6,
            }}>
              EDUCAP
            </h1>
            <p style={{ color: "#7a7a7a", fontSize: "0.88rem" }}>
              Plateforme pédagogique interactive
            </p>
          </div>

          {/* Step 1  Role */}
          <div style={{ marginBottom: 24 }}>
            <p style={{ color: "#54595f", fontSize: "0.8rem", fontWeight: 600, marginBottom: 10 }}>
              1  Sélectionnez votre profil
            </p>
            <div style={{ display: "flex", gap: 8 }}>
              {ROLES.map(r => (
                <button
                  key={r.key}
                  type="button"
                  className={`role-btn${selectedRole === r.key ? " active" : ""}`}
                  onClick={() => { setSelectedRole(r.key); setError(""); }}
                >
                  <span style={{ fontWeight: 700, fontSize: "0.85rem" }}>{r.label}</span>
                  <span style={{ fontSize: "0.82rem", opacity: 0.8, fontFamily: "Arial, sans-serif", direction: "rtl" }}>{r.arabic}</span>
                  {selectedRole === r.key && (
                    <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#f5c842", display: "block" }} />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
            <div style={{ flex: 1, height: 1, background: "#e0e0e0" }} />
            <span style={{ color: "#7a7a7a", fontSize: "0.75rem" }}>2  Vos identifiants</span>
            <div style={{ flex: 1, height: 1, background: "#e0e0e0" }} />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ opacity: selectedRole ? 1 : 0.45, pointerEvents: selectedRole ? "auto" : "none", transition: "opacity 0.2s" }}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: "block", color: "#54595f", fontSize: "0.82rem", fontWeight: 600, marginBottom: 6 }}>
                Adresse e-mail
              </label>
              <input
                className="login-input"
                type="email" value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="exemple@educap.tn"
                required
              />
            </div>

            <div style={{ marginBottom: 24 }}>
              <label style={{ display: "block", color: "#54595f", fontSize: "0.82rem", fontWeight: 600, marginBottom: 6 }}>
                Mot de passe
              </label>
              <input
                className="login-input"
                type="password" value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder=""
                required
              />
            </div>

            {error && (
              <div style={{
                background: "#fff3f3", border: "1px solid #f5c6c6",
                borderRadius: 4, padding: "10px 14px",
                color: "#c0392b", fontSize: "0.85rem",
                marginBottom: 16,
              }}>
                 {error}
              </div>
            )}

            <button
              type="submit"
              className="login-btn"
              disabled={loading || !selectedRole}
            >
              {loading ? "Connexion en cours..." : selectedRole ? `Se connecter en tant que ${activeRole?.label}` : "Sélectionnez un profil"}
            </button>
          </form>

          <p style={{ textAlign: "center", color: "#7a7a7a", fontSize: "0.75rem", marginTop: 20 }}>
             2026 EDUCAP  Tous droits réservés
          </p>
        </div>
      </main>
    </>
  );
}