"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { useAuth } from "@/lib/auth";
import { productsApi } from "@/lib/api";
import DashboardLayout from "@/components/layout/DashboardLayout";

interface Product {
  id: string;
  title: string;
  platform: string;
  price?: number;
  currency: string;
  sales_count: number;
  score?: number;
  rating?: number;
  trend: string;
  trend_pct: number;
  margin_estimate?: number;
  category?: string;
}

export default function OpportunitiesPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const locale = useLocale();
  const isFr = locale === "fr";

  const [products, setProducts] = useState<Product[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!loading && !user) router.push(`/${locale}/auth`);
  }, [user, loading, locale, router]);

  useEffect(() => {
    if (!user) return;
    // if (user.plan === "free") { setDataLoading(false); return; }
    if (user.plan === "free" && user.access_status !== "trial") {
      setDataLoading(false);
      return;
    }
    productsApi.getOpportunities()
      .then((data: any) => setProducts(data))
      .catch(console.error)
      .finally(() => setDataLoading(false));
  }, [user]);

  if (loading) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 32, height: 32, border: "2px solid var(--border2)", borderTopColor: "var(--accent)", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  if (!user) return null;

  // Paywall plan gratuit
  if (user.plan === "free" && user.access_status !== "trial") {
    return (
      <DashboardLayout>
        <div style={{ maxWidth: 600, margin: "80px auto", textAlign: "center", padding: "0 20px" }}>
          <div style={{ fontSize: 64, marginBottom: 24 }}>🏆</div>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 700, letterSpacing: "-0.03em", color: "var(--text)", marginBottom: 12 }}>
            Top Opportunités
          </h1>
          <p style={{ fontSize: 15, color: "var(--text2)", lineHeight: 1.7, marginBottom: 32 }}>
            {isFr
              ? "Accédez aux produits avec le meilleur potentiel de profit, calculés par notre algorithme. Disponible sur les plans Starter et Pro."
              : "Access products with the highest profit potential, calculated by our algorithm. Available on Starter and Pro plans."}
          </p>
          <a href={`/${locale}/#pricing`} style={{ display: "inline-block", padding: "13px 32px", background: "var(--accent)", color: "#fff", borderRadius: 10, fontFamily: "var(--font-body)", fontSize: 15, fontWeight: 700, textDecoration: "none", boxShadow: "0 4px 16px var(--accent-glow)" }}>
            {isFr ? "Passer au Starter — 10€/mois" : "Upgrade to Starter — €10/month"}
          </a>
        </div>
      </DashboardLayout>
    );
  }

  const scoreColor = (s: number) =>
    s >= 90 ? "#16a34a" : s >= 80 ? "var(--accent)" : s >= 70 ? "#ca8a04" : "var(--text3)";

  const scoreBg = (s: number) =>
    s >= 90 ? "rgba(22,163,74,0.08)" : s >= 80 ? "var(--accent-dim)" : s >= 70 ? "rgba(202,138,4,0.08)" : "var(--bg2)";

  return (
    <DashboardLayout>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em", color: "var(--text)", marginBottom: 6 }}>
            🏆 {isFr ? "Top Opportunités" : "Top Opportunities"}
          </h1>
          <p style={{ fontSize: 14, color: "var(--text3)" }}>
            {isFr
              ? "Produits avec le meilleur score opportunité — demande élevée, concurrence faible, marge maximale."
              : "Products with the highest opportunity score — high demand, low competition, maximum margin."}
          </p>
        </div>

        {/* Score legend */}
        <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap" }}>
          {[
            { label: isFr ? "Exceptionnel 90+" : "Exceptional 90+", color: "#16a34a", bg: "rgba(22,163,74,0.08)" },
            { label: isFr ? "Excellent 80-89" : "Excellent 80-89", color: "var(--accent)", bg: "var(--accent-dim)" },
            { label: isFr ? "Bon 70-79" : "Good 70-79", color: "#ca8a04", bg: "rgba(202,138,4,0.08)" },
          ].map(({ label, color, bg }) => (
            <div key={label} style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 12px", background: bg, borderRadius: 100, fontFamily: "var(--font-mono)", fontSize: 11, color }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: color, display: "inline-block" }} />
              {label}
            </div>
          ))}
        </div>

        {/* Loading */}
        {dataLoading ? (
          <div style={{ padding: "60px", textAlign: "center" }}>
            <div style={{ width: 32, height: 32, border: "2px solid var(--border2)", borderTopColor: "var(--accent)", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto" }} />
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {products.map((p, i) => (
              <div key={p.id} style={{
                background: "var(--bg)", border: "1px solid var(--border)",
                borderRadius: 12, padding: "20px 24px",
                display: "grid", gridTemplateColumns: "auto 1fr auto",
                gap: 20, alignItems: "center",
                transition: "all 0.2s",
              }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = "var(--border2)")}
                onMouseLeave={e => (e.currentTarget.style.borderColor = "var(--border)")}
              >
                {/* Rank */}
                <div style={{
                  width: 40, height: 40, borderRadius: "50%",
                  background: i < 3 ? "var(--accent-dim)" : "var(--bg2)",
                  border: `1px solid ${i < 3 ? "rgba(249,115,22,0.2)" : "var(--border)"}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontFamily: "var(--font-display)", fontSize: 16, fontWeight: 700,
                  color: i < 3 ? "var(--accent)" : "var(--text3)",
                }}>
                  {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`}
                </div>

                {/* Info */}
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6, flexWrap: "wrap" }}>
                    <span style={{ fontFamily: "var(--font-display)", fontSize: 15, fontWeight: 600, color: "var(--text)" }}>
                      {p.title}
                    </span>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, padding: "2px 8px", borderRadius: 4, background: "var(--bg2)", color: "var(--text3)", border: "1px solid var(--border)", textTransform: "capitalize" }}>
                      {p.platform}
                    </span>
                    {p.category && (
                      <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, padding: "2px 8px", borderRadius: 4, background: "var(--accent-dim)", color: "var(--accent)", border: "1px solid rgba(249,115,22,0.15)" }}>
                        {p.category}
                      </span>
                    )}
                  </div>
                  <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
                    {[
                      { label: isFr ? "Prix" : "Price",      value: p.price ? `$${p.price}` : "—"                },
                      { label: isFr ? "Ventes" : "Sales",    value: p.sales_count.toLocaleString()               },
                      { label: isFr ? "Note" : "Rating",     value: p.rating ? `${p.rating}/5 ⭐` : "—"          },
                      { label: isFr ? "Marge" : "Margin",    value: p.margin_estimate ? `${p.margin_estimate}%` : "—" },
                      { label: isFr ? "Tendance" : "Trend",  value: `${p.trend_pct > 0 ? "+" : ""}${p.trend_pct}%` },
                    ].map(({ label, value }) => (
                      <div key={label}>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text3)", marginBottom: 2 }}>{label}</div>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, fontWeight: 600, color: "var(--text)" }}>{value}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Score */}
                <div style={{ textAlign: "center" }}>
                  <div style={{
                    width: 60, height: 60, borderRadius: "50%",
                    background: scoreBg(p.score ?? 0),
                    border: `2px solid ${scoreColor(p.score ?? 0)}`,
                    display: "flex", flexDirection: "column",
                    alignItems: "center", justifyContent: "center",
                  }}>
                    <div style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 700, color: scoreColor(p.score ?? 0), lineHeight: 1 }}>
                      {p.score ?? "—"}
                    </div>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: scoreColor(p.score ?? 0), opacity: 0.7 }}>
                      SCORE
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}