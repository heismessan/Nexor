"use client";

import { useState, useTransition } from "react";
import { useLocale } from "next-intl";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import NexorLogo from "@/components/ui/NexorLogo";

export default function ResetPasswordPage() {
  const locale = useLocale();
  const isFr = locale === "fr";
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token") ?? "";

  const [newPass, setNewPass]       = useState("");
  const [confirm, setConfirm]       = useState("");
  const [showPass, setShowPass]     = useState(false);
  const [success, setSuccess]       = useState(false);
  const [error, setError]           = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

  const handleSubmit = () => {
    setError(null);
    if (newPass.length < 8) {
      setError(isFr ? "8 caractères minimum." : "Minimum 8 characters.");
      return;
    }
    if (newPass !== confirm) {
      setError(isFr ? "Les mots de passe ne correspondent pas." : "Passwords don't match.");
      return;
    }
    startTransition(async () => {
      try {
        const res = await fetch(`${API}/auth/reset-password`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token, new_password: newPass }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail);
        setSuccess(true);
        setTimeout(() => router.push(`/${locale}/auth`), 2000);
      } catch (err: any) {
        setError(err.message);
      }
    });
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg)", padding: 20 }}>
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none",
        backgroundImage: "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)",
        backgroundSize: "60px 60px",
        maskImage: "radial-gradient(ellipse 80% 80% at 50% 50%, black 20%, transparent 100%)",
      }} />

      <div style={{ width: "100%", maxWidth: 440, position: "relative", zIndex: 1 }}>
        <Link href={`/${locale}`} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, textDecoration: "none", marginBottom: 40, color: "var(--text)" }}>
          <NexorLogo size={28} />
          <span style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em" }}>Nexor</span>
        </Link>

        <div style={{ background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 20, overflow: "hidden", boxShadow: "0 24px 60px rgba(0,0,0,0.08)" }}>
          <div style={{ height: 3, background: "var(--accent)" }} />
          <div style={{ padding: "36px 40px 40px" }}>
            {!token ? (
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>❌</div>
                <p style={{ color: "#dc2626", marginBottom: 20 }}>{isFr ? "Token manquant ou invalide." : "Missing or invalid token."}</p>
                <Link href={`/${locale}/auth/forgot-password`} style={{ color: "var(--accent)", fontFamily: "var(--font-mono)", fontSize: 13 }}>
                  {isFr ? "Demander un nouveau lien" : "Request a new link"}
                </Link>
              </div>
            ) : success ? (
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
                <h1 style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 700, color: "var(--text)", marginBottom: 8 }}>
                  {isFr ? "Mot de passe réinitialisé !" : "Password reset!"}
                </h1>
                <p style={{ fontSize: 14, color: "var(--text3)" }}>
                  {isFr ? "Redirection en cours…" : "Redirecting…"}
                </p>
              </div>
            ) : (
              <>
                <h1 style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 700, letterSpacing: "-0.03em", color: "var(--text)", marginBottom: 8 }}>
                  {isFr ? "Nouveau mot de passe" : "New password"}
                </h1>
                <p style={{ fontSize: 14, color: "var(--text3)", marginBottom: 28 }}>
                  {isFr ? "Choisissez un nouveau mot de passe sécurisé." : "Choose a new secure password."}
                </p>

                <label style={{ display: "block", fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text3)", letterSpacing: "0.06em", marginBottom: 8 }}>
                  {isFr ? "NOUVEAU MOT DE PASSE" : "NEW PASSWORD"}
                </label>
                <div style={{ position: "relative", marginBottom: 16 }}>
                  <input
                    type={showPass ? "text" : "password"}
                    value={newPass}
                    onChange={e => setNewPass(e.target.value)}
                    placeholder="••••••••"
                    style={{ width: "100%", padding: "11px 44px 11px 14px", background: "var(--bg2)", border: "1px solid var(--border2)", borderRadius: 8, fontFamily: "var(--font-body)", fontSize: 14, color: "var(--text)", outline: "none" }}
                  />
                  <button onClick={() => setShowPass(!showPass)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", fontSize: 16 }}>
                    {showPass ? "🙈" : "👁️"}
                  </button>
                </div>

                <label style={{ display: "block", fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text3)", letterSpacing: "0.06em", marginBottom: 8 }}>
                  {isFr ? "CONFIRMER" : "CONFIRM"}
                </label>
                <input
                  type="password"
                  value={confirm}
                  onChange={e => setConfirm(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleSubmit()}
                  placeholder="••••••••"
                  style={{ width: "100%", padding: "11px 14px", background: "var(--bg2)", border: "1px solid var(--border2)", borderRadius: 8, fontFamily: "var(--font-body)", fontSize: 14, color: "var(--text)", outline: "none", marginBottom: 16 }}
                />

                {error && (
                  <div style={{ padding: "10px 14px", background: "rgba(220,38,38,0.06)", border: "1px solid rgba(220,38,38,0.2)", borderRadius: 8, fontFamily: "var(--font-mono)", fontSize: 12, color: "#dc2626", marginBottom: 16 }}>
                    ⚠ {error}
                  </div>
                )}

                <button onClick={handleSubmit} disabled={isPending || !newPass || !confirm} style={{
                  width: "100%", padding: "13px", background: "var(--accent)", color: "#fff",
                  border: "none", borderRadius: 10, fontFamily: "var(--font-body)", fontSize: 15,
                  fontWeight: 700, cursor: isPending ? "not-allowed" : "pointer",
                  opacity: isPending || !newPass || !confirm ? 0.7 : 1,
                }}>
                  {isPending ? "…" : (isFr ? "Réinitialiser" : "Reset password")}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}