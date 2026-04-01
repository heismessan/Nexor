"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { useAuth } from "@/lib/auth";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { authApi } from "@/lib/api";

export default function SettingsPage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const locale = useLocale();
  const isFr = locale === "fr";

  const [activeTab, setActiveTab] = useState<"profile" | "plan" | "security">("profile");

  // Profile form
  const [name, setName]   = useState("");
  const [email, setEmail] = useState("");
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Security form
  const [currentPass, setCurrentPass] = useState("");
  const [newPass, setNewPass]         = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [passError, setPassError]     = useState<string | null>(null);
  const [passSaved, setPassSaved]     = useState(false);

  useEffect(() => {
    if (!loading && !user) router.push(`/${locale}/auth`);
    if (user) { setName(user.name); setEmail(user.email); }
  }, [user, loading, locale, router]);

  if (loading || !user) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 32, height: 32, border: "2px solid var(--border2)", borderTopColor: "var(--accent)", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  const handleSaveProfile = () => {
  startTransition(async () => {
    try {
      await authApi.updateProfile(name, email);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      alert(err?.message ?? "Erreur lors de la mise à jour.");
    }
  });
};

const handleChangePassword = () => {
  setPassError(null);
  if (newPass.length < 8) {
    setPassError(isFr ? "8 caractères minimum." : "Minimum 8 characters.");
    return;
  }
  if (newPass !== confirmPass) {
    setPassError(isFr ? "Les mots de passe ne correspondent pas." : "Passwords don't match.");
    return;
  }
  startTransition(async () => {
    try {
      await authApi.updatePassword(currentPass, newPass);
      setPassSaved(true);
      setCurrentPass(""); setNewPass(""); setConfirmPass("");
      setTimeout(() => setPassSaved(false), 3000);
    } catch (err: any) {
      setPassError(err?.message ?? "Erreur.");
    }
  });
};

  const planInfo = {
    free:    { label: isFr ? "Gratuit" : "Free",    color: "var(--text3)",  bg: "var(--bg2)",        price: "0€" },
    starter: { label: "Starter",                     color: "var(--accent)", bg: "var(--accent-dim)", price: "10€/mois" },
    pro:     { label: "Pro",                          color: "#16a34a",       bg: "rgba(22,163,74,0.08)", price: "17€/mois" },
  }[user.plan];

  const tabs = [
    { key: "profile",  icon: "👤", labelFr: "Profil",   labelEn: "Profile"  },
    { key: "plan",     icon: "⭐", labelFr: "Mon plan",  labelEn: "My plan"  },
    { key: "security", icon: "🔒", labelFr: "Sécurité", labelEn: "Security" },
  ] as const;

  return (
    <DashboardLayout>
      <style>{`
        @keyframes spin{to{transform:rotate(360deg)}}
        .settings-input {
          width: 100%; padding: 11px 14px;
          background: var(--bg2); border: 1px solid var(--border2);
          border-radius: 8px; font-family: var(--font-body);
          font-size: 14px; color: var(--text); outline: none;
          transition: border-color 0.2s;
        }
        .settings-input:focus { border-color: var(--accent); }
        .settings-input:disabled {
          opacity: 0.5; cursor: not-allowed;
        }
        .settings-label {
          display: block; font-family: var(--font-mono); font-size: 11px;
          color: var(--text3); letter-spacing: 0.06em;
          text-transform: uppercase; margin-bottom: 8px;
        }
        .settings-btn {
          padding: 10px 24px; background: var(--accent); color: #fff;
          border: none; border-radius: 8px; font-family: var(--font-body);
          font-size: 14px; font-weight: 600; cursor: pointer;
          transition: all 0.2s;
        }
        .settings-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .settings-btn-ghost {
          padding: 10px 24px; background: var(--bg2);
          color: var(--text2); border: 1px solid var(--border2);
          border-radius: 8px; font-family: var(--font-body);
          font-size: 14px; cursor: pointer; transition: all 0.2s;
        }
        .settings-success {
          padding: 10px 14px; background: rgba(22,163,74,0.08);
          border: 1px solid rgba(22,163,74,0.2); border-radius: 8px;
          font-family: var(--font-mono); font-size: 12px; color: #16a34a;
        }
        .settings-error {
          padding: 10px 14px; background: rgba(220,38,38,0.06);
          border: 1px solid rgba(220,38,38,0.2); border-radius: 8px;
          font-family: var(--font-mono); font-size: 12px; color: #dc2626;
        }
      `}</style>

      <div style={{ maxWidth: 800, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em", color: "var(--text)", marginBottom: 6 }}>
            ⚙️ {isFr ? "Paramètres" : "Settings"}
          </h1>
          <p style={{ fontSize: 14, color: "var(--text3)" }}>
            {isFr ? "Gérez votre profil, votre plan et votre sécurité." : "Manage your profile, plan and security."}
          </p>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, marginBottom: 32, background: "var(--bg2)", padding: 4, borderRadius: 10, border: "1px solid var(--border)" }}>
          {tabs.map(({ key, icon, labelFr, labelEn }) => (
            <button key={key} onClick={() => setActiveTab(key)} style={{
              flex: 1, padding: "9px 0", borderRadius: 7, border: "none",
              cursor: "pointer", fontFamily: "var(--font-body)", fontSize: 13,
              fontWeight: 600, transition: "all 0.2s", display: "flex",
              alignItems: "center", justifyContent: "center", gap: 6,
              background: activeTab === key ? "var(--bg)" : "transparent",
              color: activeTab === key ? "var(--text)" : "var(--text3)",
              boxShadow: activeTab === key ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
            }}>
              {icon} {isFr ? labelFr : labelEn}
            </button>
          ))}
        </div>

        {/* ── PROFILE TAB ── */}
        {activeTab === "profile" && (
          <div style={{ background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 14, padding: "32px 28px" }}>
            {/* Avatar */}
            <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 32, paddingBottom: 28, borderBottom: "1px solid var(--border)" }}>
              <div style={{ width: 72, height: 72, borderRadius: "50%", background: "var(--accent-dim)", border: "2px solid rgba(249,115,22,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 700, color: "var(--accent)", flexShrink: 0 }}>
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 700, color: "var(--text)", marginBottom: 4 }}>{user.name}</div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text3)", marginBottom: 8 }}>{user.email}</div>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, padding: "3px 10px", borderRadius: 100, background: planInfo.bg, color: planInfo.color, border: `1px solid ${planInfo.color}30` }}>
                  {planInfo.label} — {planInfo.price}
                </span>
              </div>
            </div>

            {/* Form */}
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <div>
                <label className="settings-label">{isFr ? "NOM COMPLET" : "FULL NAME"}</label>
                <input className="settings-input" value={name} onChange={e => setName(e.target.value)} placeholder={isFr ? "Votre nom" : "Your name"} />
              </div>
              <div>
                <label className="settings-label">EMAIL</label>
                <input className="settings-input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="email@exemple.com" />
              </div>
              <div>
                <label className="settings-label">{isFr ? "MEMBRE DEPUIS" : "MEMBER SINCE"}</label>
                <input className="settings-input" value={new Date(user.created_at).toLocaleDateString(locale === "fr" ? "fr-FR" : "en-US")} disabled />
              </div>

              {saved && (
                <div className="settings-success">
                  ✓ {isFr ? "Profil mis à jour avec succès !" : "Profile updated successfully!"}
                </div>
              )}

              <div style={{ display: "flex", gap: 12 }}>
                <button className="settings-btn" onClick={handleSaveProfile} disabled={isPending}>
                  {isPending ? "…" : (isFr ? "Sauvegarder" : "Save changes")}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── PLAN TAB ── */}
        {activeTab === "plan" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Current plan */}
            <div style={{ background: "var(--bg)", border: `2px solid ${planInfo.color}30`, borderRadius: 14, padding: "28px 24px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
                <div>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text3)", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 6 }}>
                    {isFr ? "Plan actuel" : "Current plan"}
                  </div>
                  <div style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 700, color: planInfo.color }}>
                    {planInfo.label}
                  </div>
                </div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 700, color: "var(--text)" }}>
                  {planInfo.price}
                </div>
              </div>

              {/* Trial info */}
              {user.trial_ends_at && new Date(user.trial_ends_at) > new Date() && (
                <div style={{ padding: "12px 16px", background: "var(--accent-dim)", border: "1px solid rgba(249,115,22,0.2)", borderRadius: 8, fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--accent)", marginBottom: 16 }}>
                  ⏳ {isFr ? "Essai gratuit actif jusqu'au" : "Free trial active until"}{" "}
                  {new Date(user.trial_ends_at).toLocaleDateString(locale === "fr" ? "fr-FR" : "en-US")}
                </div>
              )}

              {/* Features */}
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {(user.plan === "free" ? [
                  { text: isFr ? "50 produits/jour" : "50 products/day", ok: true },
                  { text: isFr ? "Export CSV" : "CSV export", ok: false },
                  { text: "Top Opportunités", ok: false },
                  { text: "One-click Import", ok: false },
                ] : user.plan === "starter" ? [
                  { text: isFr ? "500 produits/jour" : "500 products/day", ok: true },
                  { text: isFr ? "Export CSV" : "CSV export", ok: true },
                  { text: "Top Opportunités", ok: false },
                  { text: "One-click Import", ok: false },
                ] : [
                  { text: isFr ? "Illimité" : "Unlimited", ok: true },
                  { text: isFr ? "Export CSV avancé" : "Advanced CSV", ok: true },
                  { text: "Top Opportunités", ok: true },
                  { text: "One-click Import", ok: true },
                ]).map((f) => (
                  <div key={f.text} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 14, color: f.ok ? "var(--text2)" : "var(--text3)" }}>
                    <span style={{ color: f.ok ? "var(--accent)" : "var(--text3)", fontWeight: 700 }}>{f.ok ? "✓" : "✗"}</span>
                    {f.text}
                  </div>
                ))}
              </div>
            </div>

            {/* Upgrade options */}
            {user.plan !== "pro" && (
              <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: 14, padding: "24px" }}>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 16, fontWeight: 600, color: "var(--text)", marginBottom: 16 }}>
                  {isFr ? "Passez au niveau supérieur" : "Upgrade your plan"}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
                  {(user.plan === "free" ? ["starter", "pro"] : ["pro"]).map((plan) => (
                    <a key={plan} href={`/${locale}/dashboard/upgrade`} style={{
                      display: "block", padding: "20px", borderRadius: 10, textDecoration: "none",
                      background: "var(--bg)", border: plan === "pro" ? "2px solid rgba(22,163,74,0.3)" : "1px solid var(--border)",
                      transition: "all 0.2s",
                    }}>
                      <div style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 700, color: plan === "pro" ? "#16a34a" : "var(--accent)", marginBottom: 4 }}>
                        {plan === "pro" ? "Pro" : "Starter"}
                      </div>
                      <div style={{ fontFamily: "var(--font-mono)", fontSize: 20, fontWeight: 700, color: "var(--text)", marginBottom: 12 }}>
                        {plan === "pro" ? "17€" : "10€"}<span style={{ fontSize: 12, color: "var(--text3)" }}>/mois</span>
                      </div>
                      <div style={{ display: "inline-block", padding: "8px 16px", background: plan === "pro" ? "rgba(22,163,74,0.1)" : "var(--accent-dim)", borderRadius: 8, fontFamily: "var(--font-body)", fontSize: 13, fontWeight: 600, color: plan === "pro" ? "#16a34a" : "var(--accent)" }}>
                        {isFr ? "Choisir ce plan →" : "Choose this plan →"}
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Refund policy */}
            <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: 10, padding: "16px 20px", display: "flex", gap: 12, alignItems: "flex-start" }}>
              <span style={{ fontSize: 18, flexShrink: 0 }}>ℹ️</span>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text)", marginBottom: 4 }}>
                  {isFr ? "Politique de remboursement" : "Refund policy"}
                </div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text3)", lineHeight: 1.6 }}>
                  {isFr
                    ? "Remboursement unique disponible dans les 72h après votre premier paiement. Passé ce délai, aucun remboursement ne sera accordé."
                    : "One-time refund available within 72h after your first payment. After this period, no refund will be granted."}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── SECURITY TAB ── */}
        {activeTab === "security" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Change password */}
            <div style={{ background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 14, padding: "32px 28px" }}>
              <div style={{ fontFamily: "var(--font-display)", fontSize: 16, fontWeight: 600, color: "var(--text)", marginBottom: 24 }}>
                🔑 {isFr ? "Changer le mot de passe" : "Change password"}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div>
                  <label className="settings-label">{isFr ? "MOT DE PASSE ACTUEL" : "CURRENT PASSWORD"}</label>
                  <input className="settings-input" type="password" value={currentPass} onChange={e => setCurrentPass(e.target.value)} placeholder="••••••••" />
                </div>
                <div>
                  <label className="settings-label">{isFr ? "NOUVEAU MOT DE PASSE" : "NEW PASSWORD"}</label>
                  <input className="settings-input" type="password" value={newPass} onChange={e => setNewPass(e.target.value)} placeholder="••••••••" />
                </div>
                <div>
                  <label className="settings-label">{isFr ? "CONFIRMER LE MOT DE PASSE" : "CONFIRM PASSWORD"}</label>
                  <input className="settings-input" type="password" value={confirmPass} onChange={e => setConfirmPass(e.target.value)} placeholder="••••••••" />
                </div>

                {passError && <div className="settings-error">⚠ {passError}</div>}
                {passSaved && <div className="settings-success">✓ {isFr ? "Mot de passe mis à jour !" : "Password updated!"}</div>}

                <div>
                  <button className="settings-btn" onClick={handleChangePassword} disabled={isPending || !currentPass || !newPass || !confirmPass}>
                    {isPending ? "…" : (isFr ? "Mettre à jour" : "Update password")}
                  </button>
                </div>
              </div>
            </div>

            {/* Danger zone */}
            <div style={{ background: "var(--bg)", border: "1px solid rgba(220,38,38,0.2)", borderRadius: 14, padding: "28px 24px" }}>
              <div style={{ fontFamily: "var(--font-display)", fontSize: 16, fontWeight: 600, color: "#dc2626", marginBottom: 8 }}>
                ⚠️ {isFr ? "Zone dangereuse" : "Danger zone"}
              </div>
              <p style={{ fontSize: 14, color: "var(--text3)", marginBottom: 20, lineHeight: 1.6 }}>
                {isFr
                  ? "La déconnexion mettra fin à votre session sur tous les appareils."
                  : "Logging out will end your session on all devices."}
              </p>
              <button onClick={() => logout()} style={{ padding: "10px 20px", background: "rgba(220,38,38,0.08)", color: "#dc2626", border: "1px solid rgba(220,38,38,0.2)", borderRadius: 8, fontFamily: "var(--font-body)", fontSize: 14, fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}>
                🚪 {isFr ? "Se déconnecter" : "Logout"}
              </button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}


// 