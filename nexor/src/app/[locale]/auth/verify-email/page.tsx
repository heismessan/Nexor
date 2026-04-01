"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import NexorLogo from "@/components/ui/NexorLogo";

export default function VerifyEmailPage() {
  const locale = useLocale();
  const isFr = locale === "fr";
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");

  const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

  useEffect(() => {
    if (!token) { setStatus("error"); return; }
    fetch(`${API}/auth/verify-email`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    }).then(res => {
      setStatus(res.ok ? "success" : "error");
    }).catch(() => setStatus("error"));
  }, [token]);

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg)", padding: 20 }}>
      <div style={{ width: "100%", maxWidth: 440, position: "relative", zIndex: 1, textAlign: "center" }}>
        <Link href={`/${locale}`} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, textDecoration: "none", marginBottom: 40, color: "var(--text)" }}>
          <NexorLogo size={28} />
          <span style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em" }}>Nexor</span>
        </Link>

        <div style={{ background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 20, overflow: "hidden", boxShadow: "0 24px 60px rgba(0,0,0,0.08)" }}>
          <div style={{ height: 3, background: "var(--accent)" }} />
          <div style={{ padding: "48px 40px" }}>
            {status === "loading" && (
              <>
                <div style={{ width: 40, height: 40, border: "3px solid var(--border2)", borderTopColor: "var(--accent)", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 20px" }} />
                <p style={{ color: "var(--text3)", fontFamily: "var(--font-mono)", fontSize: 13 }}>
                  {isFr ? "Vérification en cours…" : "Verifying…"}
                </p>
                <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
              </>
            )}
            {status === "success" && (
              <>
                <div style={{ fontSize: 56, marginBottom: 16 }}>✅</div>
                <h1 style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 700, color: "var(--text)", marginBottom: 12 }}>
                  {isFr ? "Email vérifié !" : "Email verified!"}
                </h1>
                <p style={{ fontSize: 14, color: "var(--text3)", marginBottom: 28 }}>
                  {isFr ? "Votre compte est maintenant vérifié." : "Your account is now verified."}
                </p>
                <Link href={`/${locale}/dashboard`} style={{ display: "inline-block", padding: "11px 28px", background: "var(--accent)", color: "#fff", borderRadius: 8, fontFamily: "var(--font-body)", fontSize: 14, fontWeight: 600, textDecoration: "none" }}>
                  {isFr ? "Accéder au dashboard →" : "Go to dashboard →"}
                </Link>
              </>
            )}
            {status === "error" && (
              <>
                <div style={{ fontSize: 56, marginBottom: 16 }}>❌</div>
                <h1 style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 700, color: "var(--text)", marginBottom: 12 }}>
                  {isFr ? "Lien invalide" : "Invalid link"}
                </h1>
                <p style={{ fontSize: 14, color: "var(--text3)", marginBottom: 28 }}>
                  {isFr ? "Ce lien est invalide ou a expiré." : "This link is invalid or has expired."}
                </p>
                <Link href={`/${locale}/auth`} style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--accent)", textDecoration: "none" }}>
                  {isFr ? "Retour à la connexion" : "Back to login"}
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}