"use client";

import { useState, useTransition } from "react";
import { useLocale } from "next-intl";
import Link from "next/link";
import NexorLogo from "@/components/ui/NexorLogo";

export default function ForgotPasswordPage() {
  const locale = useLocale();
  const isFr = locale === "fr";
  const [email, setEmail] = useState("");
  const [sent, setSent]   = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

  const handleSubmit = () => {
    if (!email.includes("@")) return;
    setError(null);
    startTransition(async () => {
      try {
        const res = await fetch(`${API}/auth/forgot-password`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.detail);
        }
        setSent(true);
      } catch (err: any) {
        setError(err.message);
      }
    });
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center",
      justifyContent: "center", background: "var(--bg)", padding: 20,
    }}>
      {/* Grid bg */}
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
            {sent ? (
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>📧</div>
                <h1 style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 700, color: "var(--text)", marginBottom: 12 }}>
                  {isFr ? "Email envoyé !" : "Email sent!"}
                </h1>
                <p style={{ fontSize: 14, color: "var(--text3)", lineHeight: 1.7, marginBottom: 28 }}>
                  {isFr
                    ? "Vérifiez votre boîte mail (et vos spams). Le lien expire dans 1 heure."
                    : "Check your inbox (and spam folder). The link expires in 1 hour."}
                </p>
                <Link href={`/${locale}/auth`} style={{ display: "inline-block", padding: "11px 24px", background: "var(--accent)", color: "#fff", borderRadius: 8, fontFamily: "var(--font-body)", fontSize: 14, fontWeight: 600, textDecoration: "none" }}>
                  {isFr ? "Retour à la connexion" : "Back to login"}
                </Link>
              </div>
            ) : (
              <>
                <h1 style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 700, letterSpacing: "-0.03em", color: "var(--text)", marginBottom: 8 }}>
                  {isFr ? "Mot de passe oublié ?" : "Forgot password?"}
                </h1>
                <p style={{ fontSize: 14, color: "var(--text3)", marginBottom: 28, lineHeight: 1.5 }}>
                  {isFr
                    ? "Entrez votre email et on vous envoie un lien de réinitialisation."
                    : "Enter your email and we'll send you a reset link."}
                </p>

                <label style={{ display: "block", fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text3)", letterSpacing: "0.06em", marginBottom: 8 }}>EMAIL</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleSubmit()}
                  placeholder={isFr ? "vous@exemple.com" : "you@example.com"}
                  style={{ width: "100%", padding: "11px 14px", background: "var(--bg2)", border: "1px solid var(--border2)", borderRadius: 8, fontFamily: "var(--font-body)", fontSize: 14, color: "var(--text)", outline: "none", marginBottom: 16 }}
                />

                {error && (
                  <div style={{ padding: "10px 14px", background: "rgba(220,38,38,0.06)", border: "1px solid rgba(220,38,38,0.2)", borderRadius: 8, fontFamily: "var(--font-mono)", fontSize: 12, color: "#dc2626", marginBottom: 16 }}>
                    ⚠ {error}
                  </div>
                )}

                <button onClick={handleSubmit} disabled={isPending || !email.includes("@")} style={{
                  width: "100%", padding: "13px", background: "var(--accent)", color: "#fff",
                  border: "none", borderRadius: 10, fontFamily: "var(--font-body)", fontSize: 15,
                  fontWeight: 700, cursor: isPending ? "not-allowed" : "pointer",
                  opacity: isPending || !email.includes("@") ? 0.7 : 1, transition: "all 0.2s",
                }}>
                  {isPending ? "…" : (isFr ? "Envoyer le lien" : "Send reset link")}
                </button>

                <Link href={`/${locale}/auth`} style={{ display: "block", textAlign: "center", marginTop: 20, fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text3)", textDecoration: "none" }}>
                  ← {isFr ? "Retour à la connexion" : "Back to login"}
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}