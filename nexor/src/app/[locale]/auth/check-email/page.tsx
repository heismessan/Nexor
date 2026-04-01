"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import NexorLogo from "@/components/ui/NexorLogo";

export default function CheckEmailPage() {
  const locale = useLocale();
  const isFr = locale === "fr";
  const searchParams = useSearchParams();
  const email = searchParams.get("email") ?? "";
  const [resent, setResent] = useState(false);

  const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

  const handleResend = async () => {
    try {
      await fetch(`${API}/auth/resend-verification`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      setResent(true);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center",
      justifyContent: "center", background: "var(--bg)", padding: 20,
    }}>
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none",
        backgroundImage: "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)",
        backgroundSize: "60px 60px",
        maskImage: "radial-gradient(ellipse 80% 80% at 50% 50%, black 20%, transparent 100%)",
      }} />

      <div style={{ width: "100%", maxWidth: 480, position: "relative", zIndex: 1 }}>
        <Link href={`/${locale}`} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, textDecoration: "none", marginBottom: 40, color: "var(--text)" }}>
          <NexorLogo size={28} />
          <span style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em" }}>Nexor</span>
        </Link>

        <div style={{ background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 20, overflow: "hidden", boxShadow: "0 24px 60px rgba(0,0,0,0.08)" }}>
          <div style={{ height: 3, background: "var(--accent)" }} />
          <div style={{ padding: "48px 40px", textAlign: "center" }}>
            <div style={{ fontSize: 64, marginBottom: 20 }}>📧</div>

            <h1 style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 700, letterSpacing: "-0.03em", color: "var(--text)", marginBottom: 12 }}>
              {isFr ? "Vérifiez votre email" : "Check your email"}
            </h1>

            <p style={{ fontSize: 15, color: "var(--text2)", lineHeight: 1.7, marginBottom: 8 }}>
              {isFr ? "Un email de vérification a été envoyé à" : "A verification email was sent to"}
            </p>
            <p style={{ fontFamily: "var(--font-mono)", fontSize: 14, fontWeight: 600, color: "var(--accent)", marginBottom: 24 }}>
              {email}
            </p>

            {/* Steps */}
            <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: 12, padding: "20px 24px", marginBottom: 28, textAlign: "left" }}>
              {[
                { icon: "1️⃣", textFr: "Ouvrez votre boîte mail",              textEn: "Open your inbox" },
                { icon: "2️⃣", textFr: "Vérifiez aussi vos spams",             textEn: "Check your spam folder too" },
                { icon: "3️⃣", textFr: "Cliquez sur le lien de vérification", textEn: "Click the verification link" },
                { icon: "4️⃣", textFr: "Accédez à votre dashboard 7 jours gratuits !", textEn: "Access your dashboard — 7 days free!" },
              ].map(({ icon, textFr, textEn }) => (
                <div key={icon} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12, fontSize: 14, color: "var(--text2)" }}>
                  <span style={{ fontSize: 18 }}>{icon}</span>
                  {isFr ? textFr : textEn}
                </div>
              ))}
            </div>

            {/* Trial reminder */}
            <div style={{ background: "var(--accent-dim)", border: "1px solid rgba(249,115,22,0.2)", borderRadius: 10, padding: "14px 20px", marginBottom: 28 }}>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--accent)", fontWeight: 600 }}>
                🎁 {isFr ? "7 jours gratuits — sans carte bancaire" : "7 days free — no credit card required"}
              </div>
            </div>

            {/* Resend */}
            {resent ? (
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "#16a34a", marginBottom: 20 }}>
                ✓ {isFr ? "Email renvoyé ! Vérifiez vos spams." : "Email resent! Check your spam."}
              </div>
            ) : (
              <p style={{ fontSize: 13, color: "var(--text3)", marginBottom: 20 }}>
                {isFr ? "Pas reçu l'email ?" : "Didn't receive the email?"}{" "}
                <button onClick={handleResend} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--accent)", fontFamily: "var(--font-mono)", fontSize: 13, textDecoration: "underline", padding: 0 }}>
                  {isFr ? "Renvoyer" : "Resend"}
                </button>
              </p>
            )}

            <Link href={`/${locale}/auth`} style={{ display: "inline-block", fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text3)", textDecoration: "none" }}>
              ← {isFr ? "Retour à la connexion" : "Back to login"}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}