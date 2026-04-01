"use client";

import { useState } from "react";
import Link from "next/link";
import { useLocale } from "next-intl";
import { useAuth } from "@/lib/auth";
import NexorLogo from "@/components/ui/NexorLogo";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const locale = useLocale();
  const isFr = locale === "fr";
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <style>{`
        .dash-layout { min-height: 100vh; background: var(--bg); }

        .dash-nav {
          position: fixed; top: 0; left: 0; right: 0; z-index: 100;
          height: 56px; padding: 0 24px;
          display: flex; align-items: center; justify-content: space-between;
          background: var(--bg); border-bottom: 1px solid var(--border);
        }
        .dash-nav-left {
          display: flex; align-items: center; gap: 32px;
        }
        .dash-logo {
          display: flex; align-items: center; gap: 8px;
          text-decoration: none; color: var(--text);
        }
        .dash-logo-text {
          font-family: var(--font-display); font-size: 18px;
          font-weight: 700; letter-spacing: -0.02em;
        }
        .dash-tabs {
          display: flex; align-items: center; gap: 4px; list-style: none;
        }
        .dash-tab {
          padding: 6px 14px; border-radius: 6px; cursor: pointer;
          font-size: 13px; font-weight: 500; color: var(--text2);
          text-decoration: none; transition: all 0.2s;
          display: flex; align-items: center; gap: 6px; white-space: nowrap;
          border: none; background: transparent;
        }
        .dash-tab:hover { background: var(--bg2); color: var(--text); }
        .dash-tab-active {
          background: var(--accent-dim); color: var(--accent);
          border-bottom: 2px solid var(--accent);
        }
        .dash-nav-right {
          display: flex; align-items: center; gap: 12px;
        }
        .dash-plan-badge {
          font-family: var(--font-mono); font-size: 10px;
          padding: 3px 8px; border-radius: 100px;
          letter-spacing: 0.06em; text-transform: uppercase;
        }
        .dash-plan-free {
          background: var(--bg2); color: var(--text3);
          border: 1px solid var(--border2);
        }
        .dash-plan-starter {
          background: var(--accent-dim); color: var(--accent);
          border: 1px solid rgba(249,115,22,0.2);
        }
        .dash-plan-pro {
          background: rgba(22,163,74,0.08); color: #16a34a;
          border: 1px solid rgba(22,163,74,0.2);
        }
        .dash-user-btn {
          display: flex; align-items: center; gap: 8px;
          background: var(--bg2); border: 1px solid var(--border);
          border-radius: 8px; padding: 6px 12px; cursor: pointer;
          transition: all 0.2s; position: relative;
        }
        .dash-user-btn:hover { border-color: var(--border2); }
        .dash-avatar {
          width: 28px; height: 28px; border-radius: 50%;
          background: var(--accent-dim); border: 1px solid rgba(249,115,22,0.2);
          display: flex; align-items: center; justify-content: center;
          font-family: var(--font-display); font-size: 11px;
          font-weight: 700; color: var(--accent);
        }
        .dash-user-name {
          font-size: 13px; font-weight: 500; color: var(--text);
        }
        .dash-dropdown {
          position: absolute; top: calc(100% + 8px); right: 0;
          background: var(--bg); border: 1px solid var(--border);
          border-radius: 10px; overflow: hidden; min-width: 180px;
          box-shadow: 0 8px 24px rgba(0,0,0,0.08);
        }
        .dash-dropdown-item {
          display: block; padding: 10px 16px; font-size: 13px;
          color: var(--text2); text-decoration: none; transition: background 0.2s;
          cursor: pointer; border: none; background: transparent;
          width: 100%; text-align: left;
        }
        .dash-dropdown-item:hover { background: var(--bg2); color: var(--text); }
        .dash-dropdown-divider { height: 1px; background: var(--border); }
        .dash-dropdown-danger { color: #dc2626 !important; }
        .dash-dropdown-danger:hover { background: rgba(220,38,38,0.06) !important; }

        .dash-upgrade-bar {
          background: var(--accent-dim); border-bottom: 1px solid rgba(249,115,22,0.15);
          padding: 8px 24px; display: flex; align-items: center;
          justify-content: space-between; margin-top: 56px;
        }
        .dash-upgrade-text {
          font-family: var(--font-mono); font-size: 11px; color: var(--accent);
          letter-spacing: 0.04em;
        }
        .dash-upgrade-btn {
          font-family: var(--font-mono); font-size: 11px; font-weight: 500;
          color: #fff; background: var(--accent); border: none;
          padding: 4px 12px; border-radius: 100px; cursor: pointer;
          text-decoration: none; letter-spacing: 0.04em;
        }

        .dash-content { padding: 24px; }

        @media (max-width: 768px) {
          .dash-nav { padding: 0 16px; }
          .dash-tabs { display: none; }
          .dash-user-name { display: none; }
          .dash-content { padding: 16px; }
        }
        @media (max-width: 768px) {
        .dash-nav { padding: 0 16px; }
        .dash-tabs { display: none; }
        .dash-user-name { display: none; }
        .dash-content { padding: 16px; }
        .dash-upgrade-bar { flex-direction: column; gap: 8px; text-align: center; }
        }
      `}</style>

      <div className="dash-layout">
        {/* Navbar */}
        <nav className="dash-nav">
          <div className="dash-nav-left">
            <Link href={`/${locale}/dashboard`} className="dash-logo">
              <NexorLogo size={20} />
              <span className="dash-logo-text">Nexor</span>
            </Link>
            <ul className="dash-tabs">
              {[
                { href: "dashboard",              icon: "📦", labelFr: "Produits",         labelEn: "Products"         },
                { href: "dashboard/comparison",   icon: "⚖️", labelFr: "Comparaison",      labelEn: "Comparison"       },
                { href: "dashboard/opportunities",icon: "🏆", labelFr: "Top Opportunités", labelEn: "Top Opportunities"},
                { href: "dashboard/trends",       icon: "📈", labelFr: "Tendances Pro",    labelEn: "Pro Trends"       },
              ].map(({ href, icon, labelFr, labelEn }) => (
                <li key={href}>
                  <Link
                    href={`/${locale}/${href}`}
                    className="dash-tab"
                  >
                    {icon} {isFr ? labelFr : labelEn}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="dash-nav-right">
            {/* Plan badge */}
            <span className={`dash-plan-badge dash-plan-${user?.plan}`}>
              {user?.plan === "free"
                ? (isFr ? "Gratuit" : "Free")
                : user?.plan === "starter" ? "Starter" : "Pro"}
            </span>

            {/* User menu */}
            <div className="dash-user-btn" onClick={() => setMenuOpen(!menuOpen)}>
              <div className="dash-avatar">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <span className="dash-user-name">{user?.name?.split(" ")[0]}</span>
              <span style={{ fontSize: 10, color: "var(--text3)" }}>▾</span>

              {menuOpen && (
                <div className="dash-dropdown">
                  <div style={{ padding: "10px 16px", borderBottom: "1px solid var(--border)" }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text)" }}>{user?.name}</div>
                    <div style={{ fontSize: 11, color: "var(--text3)", fontFamily: "var(--font-mono)", marginTop: 2 }}>{user?.email}</div>
                  </div>
                  <Link href={`/${locale}/dashboard/settings`} className="dash-dropdown-item">
                    ⚙️ {isFr ? "Paramètres" : "Settings"}
                  </Link>
                  <Link href={`/${locale}/dashboard/upgrade`} className="dash-dropdown-item">
                  ⭐ {isFr ? "Upgrader mon plan" : "Upgrade plan"}
                </Link>
                  <div className="dash-dropdown-divider" />
                  <button onClick={() => logout()} className="dash-dropdown-item dash-dropdown-danger">
                    🚪 {isFr ? "Se déconnecter" : "Logout"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </nav>

        {/* Bannière selon le statut */}
{user?.access_status === "trial" && user?.trial_ends_at && (
  <div style={{
    background: "rgba(22,163,74,0.06)", borderBottom: "1px solid rgba(22,163,74,0.15)",
    padding: "8px 24px", display: "flex", alignItems: "center",
    justifyContent: "space-between", marginTop: 56,
  }}>
    <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "#16a34a" }}>
      🎁 {isFr ? "Essai gratuit actif" : "Free trial active"} —{" "}
      {isFr ? "expire le" : "expires on"}{" "}
      {new Date(user.trial_ends_at).toLocaleDateString(locale === "fr" ? "fr-FR" : "en-US")}
    </span>
    <Link href={`/${locale}/dashboard/upgrade`} style={{
      fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 500,
      color: "#fff", background: "#16a34a", border: "none",
      padding: "4px 12px", borderRadius: 100, cursor: "pointer",
      textDecoration: "none", letterSpacing: "0.04em",
    }}>
      {isFr ? "Passer au Pro" : "Upgrade to Pro"}
    </Link>
  </div>
)}

{user?.access_status === "free" && (
  <div style={{
    background: "var(--accent-dim)", borderBottom: "1px solid rgba(249,115,22,0.15)",
    padding: "8px 24px", display: "flex", alignItems: "center",
    justifyContent: "space-between", marginTop: 56,
  }}>
    <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--accent)" }}>
      ⚡ {isFr ? "Essai expiré — fonctionnalités limitées" : "Trial expired — limited features"}
    </span>
    <Link href={`/${locale}/dashboard/upgrade`} style={{
      fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 500,
      color: "#fff", background: "var(--accent)", border: "none",
      padding: "4px 12px", borderRadius: 100, cursor: "pointer",
      textDecoration: "none", letterSpacing: "0.04em",
    }}>
      {isFr ? "Passer au Pro" : "Upgrade to Pro"}
    </Link>
  </div>
)}

        {/* Main content */}
        <div className={`dash-content ${user?.plan === "free" ? "" : "dash-content-top"}`}
          style={{ marginTop: user?.plan !== "free" ? "56px" : undefined }}>
          {children}
        </div>
      </div>
    </>
  );
}