"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { useAuth } from "@/lib/auth";
import DashboardLayout from "@/components/layout/DashboardLayout";

export default function TrendsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const locale = useLocale();
  const isFr = locale === "fr";

  useEffect(() => {
    if (!loading && !user) router.push(`/${locale}/auth`);
  }, [user, loading, locale, router]);

  if (loading) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 32, height: 32, border: "2px solid var(--border2)", borderTopColor: "var(--accent)", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  if (!user) return null;

  // Page réservée Starter/Pro
  if (user.plan === "free" && user.access_status !== "trial") {
    return (
      <DashboardLayout>
        <div style={{ maxWidth: 600, margin: "80px auto", textAlign: "center", padding: "0 20px" }}>
          <div style={{ fontSize: 64, marginBottom: 24 }}>📈</div>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 700, letterSpacing: "-0.03em", color: "var(--text)", marginBottom: 12 }}>
            {isFr ? "Tendances Pro" : "Pro Trends"}
          </h1>
          <p style={{ fontSize: 15, color: "var(--text2)", lineHeight: 1.7, marginBottom: 32 }}>
            {isFr
              ? "Accédez aux tendances Google par pays, aux produits émergents et aux analyses de marché avancées. Disponible sur les plans Starter et Pro."
              : "Access Google Trends by country, emerging products and advanced market analysis. Available on Starter and Pro plans."}
          </p>
          <a href={`/${locale}/#pricing`} style={{ display: "inline-block", padding: "13px 32px", background: "var(--accent)", color: "#fff", borderRadius: 10, fontFamily: "var(--font-body)", fontSize: 15, fontWeight: 700, textDecoration: "none", boxShadow: "0 4px 16px var(--accent-glow)" }}>
            {isFr ? "Passer au Starter — 10€/mois" : "Upgrade to Starter — €10/month"}
          </a>
        </div>
      </DashboardLayout>
    );
  }

  const countries = [
    { code: "FR", flag: "🇫🇷", name: "France" },
    { code: "US", flag: "🇺🇸", name: "États-Unis" },
    { code: "GB", flag: "🇬🇧", name: "Royaume-Uni" },
    { code: "DE", flag: "🇩🇪", name: "Allemagne" },
    { code: "SN", flag: "🇸🇳", name: "Sénégal" },
    { code: "CI", flag: "🇨🇮", name: "Côte d'Ivoire" },
  ];

  const trends = [
    { keyword: "wireless earbuds", volume: 892000, growth: "+34%", category: "Electronics" },
    { keyword: "led strip lights", volume: 673000, growth: "+210%", category: "Home" },
    { keyword: "stanley cup", volume: 1200000, growth: "+156%", category: "Kitchen" },
    { keyword: "posture corrector", volume: 445000, growth: "+189%", category: "Health" },
    { keyword: "gel nail kit", volume: 334000, growth: "+89%", category: "Beauty" },
    { keyword: "portable blender", volume: 287000, growth: "+67%", category: "Kitchen" },
    { keyword: "compression socks", volume: 654000, growth: "+45%", category: "Sports" },
    { keyword: "led face mask", volume: 198000, growth: "+144%", category: "Beauty" },
    { keyword: "smart watch fitness", volume: 765000, growth: "+44%", category: "Electronics" },
    { keyword: "bamboo cutting board", volume: 234000, growth: "+34%", category: "Kitchen" },
  ];

  const [selectedCountry, setSelectedCountry] = useState("FR");

  return (
    <DashboardLayout>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em", color: "var(--text)", marginBottom: 6 }}>
            📈 {isFr ? "Tendances Pro" : "Pro Trends"}
          </h1>
          <p style={{ fontSize: 14, color: "var(--text3)" }}>
            {isFr
              ? "Recherches Google en temps réel par pays — anticipez les tendances avant vos concurrents."
              : "Real-time Google searches by country — anticipate trends before your competitors."}
          </p>
        </div>

        {/* Country selector */}
        <div style={{ display: "flex", gap: 8, marginBottom: 28, flexWrap: "wrap" }}>
          {countries.map(c => (
            <button key={c.code} onClick={() => setSelectedCountry(c.code)} style={{
              padding: "8px 16px", borderRadius: 8, cursor: "pointer",
              fontFamily: "var(--font-mono)", fontSize: 12, transition: "all 0.2s",
              background: selectedCountry === c.code ? "var(--accent-dim)" : "var(--bg2)",
              border: `1px solid ${selectedCountry === c.code ? "rgba(249,115,22,0.3)" : "var(--border)"}`,
              color: selectedCountry === c.code ? "var(--accent)" : "var(--text2)",
              display: "flex", alignItems: "center", gap: 6,
            }}>
              {c.flag} {c.name}
            </button>
          ))}
        </div>

        {/* Trends grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16, marginBottom: 32 }}>
          {trends.map((t, i) => (
            <div key={i} style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: 12, padding: "20px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", transition: "all 0.2s" }}>
              <div>
                <div style={{ fontFamily: "var(--font-body)", fontSize: 14, fontWeight: 600, color: "var(--text)", marginBottom: 4 }}>
                  {t.keyword}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text3)" }}>
                    {(t.volume / 1000).toFixed(0)}K {isFr ? "recherches/mois" : "searches/mo"}
                  </span>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, padding: "2px 6px", borderRadius: 4, background: "var(--accent-dim)", color: "var(--accent)", border: "1px solid rgba(249,115,22,0.2)" }}>
                    {t.category}
                  </span>
                </div>
              </div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 16, fontWeight: 700, color: "#16a34a" }}>
                {t.growth}
              </div>
            </div>
          ))}
        </div>

        {/* Coming soon note */}
        <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: 12, padding: "20px 24px", display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 20 }}>🔄</span>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text)", marginBottom: 2 }}>
              {isFr ? "Données Google Trends en temps réel — bientôt disponible" : "Real-time Google Trends data — coming soon"}
            </div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text3)" }}>
              {isFr
                ? "L'intégration Google Trends API est en cours de déploiement. Les données affichées sont des exemples."
                : "Google Trends API integration is being deployed. Displayed data is sample data."}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}