"use client";

import { useState, useTransition } from "react";
import { useLocale } from "next-intl";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import NexorLogo from "@/components/ui/NexorLogo";
import { paymentsApi } from "@/lib/api";


type Mode = "login" | "signup";




export default function AuthPage() {

  const searchParams = useSearchParams();
  const redirectTo  = searchParams.get("redirect");
  const planParam   = searchParams.get("plan");
  const billingParam= searchParams.get("billing");

  const locale = useLocale();
  const isFr = locale === "fr";
  const { login, signup, loginWithGoogle } = useAuth();

  const [mode, setMode] = useState<Mode>("login");
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const switchMode = (next: Mode) => {
    setMode(next);
    setError(null);
    setName(""); setEmail(""); setPassword("");
  };

  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const [resentEmail, setResentEmail]         = useState(false);

  const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

  const handleResendVerification = async () => {
    if (!unverifiedEmail) return;
    try {
      await fetch(`${API}/auth/resend-verification`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: unverifiedEmail }),
      });
      setResentEmail(true);
    } catch (err) {
      console.error(err);
    }
  };



  const handleSubmit = () => {
  setError(null);
  startTransition(async () => {
    try {
      let redirectAfter: string | undefined;
      if (redirectTo === "pricing" && planParam && billingParam) {
        redirectAfter = `/${locale}/#pricing`;
      }

      if (mode === "login") {
        await login(email, password, redirectAfter);
      } else {
        if (password.length < 8) {
          setError(isFr
            ? "Mot de passe trop court (8 caractères minimum)."
            : "Password too short (8 characters minimum).");
          return;
        }
        await signup(name, email, password, redirectAfter);
      }
    } catch (err: any) {
      // Email non vérifié
      if (err?.message === "email_not_verified") {
        setUnverifiedEmail(email);
        return;
      }
      setError(err?.message ?? (isFr ? "Une erreur est survenue." : "Something went wrong."));
    }
  });
};

  return (
    <>
      <style>{`
        .auth-page {
          min-height: 100vh; display: flex; align-items: center;
          justify-content: center; background: var(--bg);
          padding: 20px; position: relative; overflow: hidden;
        }
        .auth-grid {
          position: fixed; inset: 0; pointer-events: none;
          background-image:
            linear-gradient(var(--border) 1px, transparent 1px),
            linear-gradient(90deg, var(--border) 1px, transparent 1px);
          background-size: 60px 60px;
          mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, black 20%, transparent 100%);
        }
        .auth-container { width: 100%; max-width: 440px; position: relative; z-index: 1; }
        .auth-logo {
          display: flex; align-items: center; justify-content: center;
          gap: 10px; text-decoration: none; margin-bottom: 40px;
          color: var(--text);
        }
        .auth-logo-text {
          font-family: var(--font-display); font-size: 24px;
          font-weight: 700; letter-spacing: -0.02em;
        }
        .auth-card {
          background: var(--bg); border: 1px solid var(--border);
          border-radius: 20px; overflow: hidden;
          box-shadow: 0 24px 60px rgba(0,0,0,0.08);
        }
        .auth-card-top { height: 3px; background: var(--accent); }
        .auth-card-body { padding: 36px 40px 40px; }
        .auth-toggle {
          display: flex; background: var(--bg2); border-radius: 10px;
          padding: 4px; margin-bottom: 32px; border: 1px solid var(--border);
        }
        .auth-toggle-btn {
          flex: 1; padding: 9px 0; border-radius: 7px; border: none;
          cursor: pointer; font-family: var(--font-body); font-size: 14px;
          font-weight: 600; transition: all 0.2s;
        }
        .auth-toggle-btn-active {
          background: var(--bg); color: var(--text);
          box-shadow: 0 1px 4px rgba(0,0,0,0.1);
        }
        .auth-toggle-btn-inactive { background: transparent; color: var(--text3); }
        .auth-title {
          font-family: var(--font-display); font-size: 24px; font-weight: 700;
          letter-spacing: -0.03em; color: var(--text); margin-bottom: 8px;
        }
        .auth-subtitle {
          font-size: 14px; color: var(--text3); margin-bottom: 28px; line-height: 1.5;
        }
        .auth-google-btn {
          width: 100%; padding: 11px 16px; margin-bottom: 24px;
          background: var(--bg2); border: 1px solid var(--border2);
          border-radius: 10px; cursor: pointer; display: flex;
          align-items: center; justify-content: center; gap: 10px;
          font-family: var(--font-body); font-size: 14px; font-weight: 500;
          color: var(--text2); transition: all 0.2s;
        }
        .auth-google-btn:hover { border-color: var(--accent); color: var(--text); }
        .auth-divider {
          display: flex; align-items: center; gap: 12px; margin-bottom: 24px;
        }
        .auth-divider-line { flex: 1; height: 1px; background: var(--border); }
        .auth-divider-text {
          font-family: var(--font-mono); font-size: 11px;
          color: var(--text3); letter-spacing: 0.06em;
        }
        .auth-label {
          display: block; font-family: var(--font-mono); font-size: 11px;
          color: var(--text3); letter-spacing: 0.06em; margin-bottom: 8px;
        }
        .auth-input {
          width: 100%; padding: 11px 14px;
          background: var(--bg2); border: 1px solid var(--border2);
          border-radius: 8px; font-family: var(--font-body);
          font-size: 14px; color: var(--text); outline: none;
          transition: border-color 0.2s; margin-bottom: 16px;
        }
        .auth-input:focus { border-color: var(--accent); }
        .auth-input::placeholder { color: var(--text3); }
        .auth-pass-wrap { position: relative; margin-bottom: 16px; }
        .auth-pass-wrap .auth-input { margin-bottom: 0; padding-right: 44px; }
        .auth-pass-toggle {
          position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
          background: none; border: none; cursor: pointer;
          color: var(--text3); font-size: 16px; padding: 4px;
        }
        .auth-forgot {
          font-family: var(--font-mono); font-size: 11px;
          color: var(--accent); opacity: 0.8; text-decoration: none;
          float: right; margin-bottom: 8px; display: block;
        }
        .auth-hint {
          font-family: var(--font-mono); font-size: 11px;
          color: var(--text3); margin-top: 6px;
        }
        .auth-error {
          padding: 10px 14px; background: rgba(220,38,38,0.06);
          border: 1px solid rgba(220,38,38,0.2); border-radius: 8px;
          font-size: 13px; color: #dc2626; font-family: var(--font-mono);
          margin-bottom: 16px;
        }
        .auth-submit-btn {
          width: 100%; margin-top: 8px; padding: 13px 0;
          border: none; border-radius: 10px; cursor: pointer;
          font-family: var(--font-body); font-size: 15px; font-weight: 700;
          transition: all 0.2s; display: flex; align-items: center;
          justify-content: center; gap: 8px;
        }
        .auth-submit-btn-active {
          background: var(--accent); color: #fff;
          box-shadow: 0 4px 16px var(--accent-glow);
        }
        .auth-submit-btn-loading {
          background: var(--bg2); color: var(--text3); cursor: not-allowed;
        }
        .auth-spinner {
          width: 16px; height: 16px; border: 2px solid var(--border2);
          border-top-color: var(--text3); border-radius: 50%;
          animation: spin 0.8s linear infinite; display: inline-block;
        }
        .auth-terms {
          margin-top: 16px; text-align: center;
          font-size: 12px; color: var(--text3); line-height: 1.6;
        }
        .auth-terms a { color: var(--accent); opacity: 0.8; text-decoration: none; }
        .auth-back {
          text-align: center; margin-top: 24px;
          font-family: var(--font-mono); font-size: 12px;
          color: var(--text3); text-decoration: none;
          display: block;
        }
        .auth-trial-note {
          text-align: center; margin-top: 16px;
          font-family: var(--font-mono); font-size: 11px; color: var(--text3);
        }
        .auth-trial-note span { color: var(--accent); }
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (max-width: 480px) {
          .auth-card-body { padding: 28px 24px 32px; }
        }
      `}</style>

      <div className="auth-page">
        <div className="auth-grid" />
        <div className="auth-container">
          {/* Logo */}
          <Link href={`/${locale}`} className="auth-logo">
            <NexorLogo size={28} />
            <span className="auth-logo-text">Nexor</span>
          </Link>

          {/* Card */}
          <div className="auth-card">
            <div className="auth-card-top" />
            <div className="auth-card-body">
              {/* Toggle */}
              <div className="auth-toggle">
                {(["login", "signup"] as Mode[]).map((m) => (
                  <button
                    key={m}
                    onClick={() => switchMode(m)}
                    className={`auth-toggle-btn ${mode === m ? "auth-toggle-btn-active" : "auth-toggle-btn-inactive"}`}
                  >
                    {m === "login"
                      ? (isFr ? "Connexion" : "Login")
                      : (isFr ? "Inscription" : "Sign up")}
                  </button>
                ))}
              </div>

              {/* Title */}
              <h1 className="auth-title">
                {mode === "login"
                  ? (isFr ? "Bon retour 👋" : "Welcome back 👋")
                  : (isFr ? "Créer un compte" : "Create an account")}
              </h1>
              <p className="auth-subtitle">
                {mode === "login"
                  ? (isFr ? "Connectez-vous pour accéder à votre tableau de bord." : "Sign in to access your dashboard.")
                  : (isFr ? "7 jours gratuits — sans carte bancaire." : "7 days free — no credit card required.")}
              </p>

              {/* Google */}
              <button onClick={loginWithGoogle} className="auth-google-btn">
                <svg width="18" height="18" viewBox="0 0 48 48">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
                </svg>
                {isFr ? "Continuer avec Google" : "Continue with Google"}
              </button>

              {/* Divider */}
              <div className="auth-divider">
                <div className="auth-divider-line" />
                <span className="auth-divider-text">
                  {isFr ? "OU PAR EMAIL" : "OR WITH EMAIL"}
                </span>
                <div className="auth-divider-line" />
              </div>

              {/* Form */}
              {mode === "signup" && (
                <div>
                  <label className="auth-label">{isFr ? "NOM COMPLET" : "FULL NAME"}</label>
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder={isFr ? "Jean Dupont" : "John Doe"}
                    className="auth-input"
                  />
                </div>
              )}

              <div>
                <label className="auth-label">EMAIL</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder={isFr ? "vous@exemple.com" : "you@example.com"}
                  className="auth-input"
                />
              </div>

              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <label className="auth-label">{isFr ? "MOT DE PASSE" : "PASSWORD"}</label>
                  {mode === "login" && (
                    <Link href={`/${locale}/auth/forgot-password`} className="auth-forgot">
                      {isFr ? "Mot de passe oublié ?" : "Forgot password?"}
                    </Link>
                  )}
                </div>
                <div className="auth-pass-wrap">
                  <input
                    type={showPass ? "text" : "password"}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="auth-input"
                    onKeyDown={e => e.key === "Enter" && handleSubmit()}
                  />
                  <button className="auth-pass-toggle" onClick={() => setShowPass(!showPass)}>
                    {showPass ? "🙈" : "👁️"}
                  </button>
                </div>
                {mode === "signup" && (
                  <p className="auth-hint">{isFr ? "8 caractères minimum" : "Minimum 8 characters"}</p>
                )}
              </div>

              {/* Error */}
              {error && <div className="auth-error">⚠ {error}</div>}

              {/* Email non vérifié */}
                {unverifiedEmail && (
                  <div style={{
                    padding: "16px", background: "rgba(249,115,22,0.06)",
                    border: "1px solid rgba(249,115,22,0.2)", borderRadius: 10,
                    marginBottom: 16,
                  }}>
                    <div style={{ fontFamily: "var(--font-display)", fontSize: 15, fontWeight: 600, color: "var(--accent)", marginBottom: 6 }}>
                      ✉️ {isFr ? "Vérifiez votre email" : "Verify your email"}
                    </div>
                    <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.6, marginBottom: 12 }}>
                      {isFr
                        ? `Un email de vérification a été envoyé à ${unverifiedEmail}. Vérifiez aussi vos spams.`
                        : `A verification email was sent to ${unverifiedEmail}. Check your spam folder too.`}
                    </p>
                    {resentEmail ? (
                      <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "#16a34a" }}>
                        ✓ {isFr ? "Email renvoyé !" : "Email resent!"}
                      </div>
                    ) : (
                      <button onClick={handleResendVerification} style={{
                        background: "none", border: "none", cursor: "pointer",
                        fontFamily: "var(--font-mono)", fontSize: 12,
                        color: "var(--accent)", textDecoration: "underline", padding: 0,
                      }}>
                        {isFr ? "Renvoyer l'email →" : "Resend email →"}
                      </button>
                    )}
                  </div>
                )}

              {/* Submit */}
              <button
                onClick={handleSubmit}
                disabled={isPending}
                className={`auth-submit-btn ${isPending ? "auth-submit-btn-loading" : "auth-submit-btn-active"}`}
              >
                {isPending ? (
                  <><span className="auth-spinner" />{isFr ? "Chargement…" : "Loading…"}</>
                ) : (
                  mode === "login"
                    ? (isFr ? "Se connecter" : "Sign in")
                    : (isFr ? "Créer mon compte" : "Create my account")
                )}
              </button>

              {/* Trial note */}
              {mode === "signup" && (
                <p className="auth-trial-note">
                  <span>✓</span> {isFr ? "7 jours gratuits — aucune carte bancaire requise" : "7 days free — no credit card required"}
                </p>
              )}

              {/* Terms */}
              {mode === "signup" && (
                <p className="auth-terms">
                  {isFr ? "En créant un compte, vous acceptez nos" : "By creating an account, you agree to our"}{" "}
                  <Link href={`/${locale}/terms`}>{isFr ? "Conditions" : "Terms"}</Link>
                  {" "}{isFr ? "et notre" : "and our"}{" "}
                  <Link href={`/${locale}/privacy`}>{isFr ? "Politique de confidentialité" : "Privacy Policy"}</Link>.
                </p>
              )}
            </div>
          </div>

          {/* Back */}
          <Link href={`/${locale}`} className="auth-back">
            ← {isFr ? "Retour à l'accueil" : "Back to home"}
          </Link>
        </div>
      </div>
    </>
  );
}