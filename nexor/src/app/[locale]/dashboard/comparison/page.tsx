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
}

export default function ComparisonPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const locale = useLocale();
  const isFr = locale === "fr";

  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string>("");
  const [matches, setMatches] = useState<Product[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!loading && !user) router.push(`/${locale}/auth`);
  }, [user, loading, locale, router]);

  useEffect(() => {
    if (!user) return;
    productsApi.getProducts({ per_page: 100 })
      .then((data: any) => setProducts(data.items))
      .finally(() => setDataLoading(false));
  }, [user]);

  // Trouver les produits identiques sur différentes plateformes
  const uniqueTitles = [...new Set(
    products
      .filter(p => p.title.toLowerCase().includes(search.toLowerCase()))
      .map(p => p.title)
  )].filter(title =>
    products.filter(p => p.title === title).length > 1
  );

  useEffect(() => {
    if (selected) {
      setMatches(products.filter(p => p.title === selected)
        .sort((a, b) => (a.price ?? 0) - (b.price ?? 0)));
    }
  }, [selected, products]);

  const bestPrice = matches.length ? Math.min(...matches.map(p => p.price ?? Infinity)) : 0;

  if (loading) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 32, height: 32, border: "2px solid var(--border2)", borderTopColor: "var(--accent)", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  if (!user) return null;

  return (
    <DashboardLayout>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em", color: "var(--text)", marginBottom: 6 }}>
            {isFr ? "⚖️ Comparaison multi-plateformes" : "⚖️ Cross-platform comparison"}
          </h1>
          <p style={{ fontSize: 14, color: "var(--text3)" }}>
            {isFr
              ? "Sélectionnez un produit pour comparer ses prix sur toutes les plateformes."
              : "Select a product to compare its prices across all platforms."}
          </p>
        </div>

        {/* Search + Select */}
        <div style={{ display: "flex", gap: 12, marginBottom: 28, flexWrap: "wrap" }}>
          <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={isFr ? "Filtrer les produits..." : "Filter products..."}
              style={{ width: "100%", padding: "10px 14px 10px 36px", background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: 8, fontFamily: "var(--font-body)", fontSize: 13, color: "var(--text)", outline: "none" }}
            />
            <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text3)" }}>🔍</span>
          </div>
          <select
            value={selected}
            onChange={e => setSelected(e.target.value)}
            style={{ flex: 2, minWidth: 250, padding: "10px 14px", background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: 8, fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--text2)", outline: "none", cursor: "pointer" }}
          >
            <option value="">{isFr ? "-- Choisir un produit --" : "-- Choose a product --"}</option>
            {uniqueTitles.map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        {/* Empty state */}
        {!selected && (
          <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: 16, padding: "60px 20px", textAlign: "center" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>⚖️</div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 600, color: "var(--text)", marginBottom: 8 }}>
              {isFr ? "Choisissez un produit" : "Choose a product"}
            </div>
            <p style={{ fontSize: 14, color: "var(--text3)", maxWidth: 400, margin: "0 auto" }}>
              {isFr
                ? "Sélectionnez un produit dans la liste pour voir sa comparaison de prix entre plateformes."
                : "Select a product from the list to see its price comparison across platforms."}
            </p>
          </div>
        )}

        {/* Comparison table */}
        {selected && matches.length > 0 && (
          <>
            <div style={{ marginBottom: 20, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 700, color: "var(--text)", letterSpacing: "-0.02em" }}>
                {selected}
              </h2>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text3)" }}>
                {matches.length} {isFr ? "plateformes" : "platforms"}
              </span>
            </div>

            {/* Cards grid */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginBottom: 28 }}>
              {matches.map((p) => {
                const isBest = p.price === bestPrice;
                const diff = p.price && bestPrice ? ((p.price - bestPrice) / bestPrice * 100).toFixed(0) : "0";
                return (
                  <div key={p.id} style={{
                    background: isBest ? "var(--accent-dim)" : "var(--bg2)",
                    border: `1px solid ${isBest ? "rgba(249,115,22,0.3)" : "var(--border)"}`,
                    borderRadius: 14, padding: "24px 20px", position: "relative",
                    transition: "all 0.2s",
                  }}>
                    {isBest && (
                      <div style={{
                        position: "absolute", top: -10, left: "50%", transform: "translateX(-50%)",
                        background: "var(--accent)", color: "#fff", fontFamily: "var(--font-mono)",
                        fontSize: 10, padding: "3px 12px", borderRadius: 100,
                        letterSpacing: "0.06em", textTransform: "uppercase", whiteSpace: "nowrap",
                      }}>
                        {isFr ? "Meilleur prix" : "Best price"}
                      </div>
                    )}
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text3)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 12 }}>
                      {p.platform.charAt(0).toUpperCase() + p.platform.slice(1)}
                    </div>
                    <div style={{ fontFamily: "var(--font-display)", fontSize: 32, fontWeight: 700, color: isBest ? "var(--accent)" : "var(--text)", letterSpacing: "-0.03em", marginBottom: 8 }}>
                      ${p.price}
                    </div>
                    {!isBest && (
                      <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "#dc2626" }}>
                        +{diff}% {isFr ? "plus cher" : "more expensive"}
                      </div>
                    )}
                    <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 8 }}>
                      {[
                        { label: isFr ? "Ventes" : "Sales",  value: p.sales_count.toLocaleString() },
                        { label: "Score",                     value: p.score ? String(p.score) : "—" },
                        { label: isFr ? "Note" : "Rating",   value: p.rating ? `${p.rating}/5` : "—" },
                        { label: "Marge",                     value: p.margin_estimate ? `${p.margin_estimate}%` : "—" },
                      ].map(({ label, value }) => (
                        <div key={label} style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                          <span style={{ color: "var(--text3)", fontFamily: "var(--font-mono)" }}>{label}</span>
                          <span style={{ color: "var(--text)", fontWeight: 600, fontFamily: "var(--font-mono)" }}>{value}</span>
                        </div>
                      ))}
                    </div>
                    <a href={p.platform === "amazon" ? `https://www.amazon.com/s?k=${encodeURIComponent(selected)}` : "#"}
                      target="_blank" rel="noopener noreferrer"
                      style={{ display: "block", marginTop: 16, textAlign: "center", padding: "8px", background: "var(--bg)", border: "1px solid var(--border2)", borderRadius: 8, fontSize: 12, color: "var(--text2)", textDecoration: "none", fontFamily: "var(--font-mono)", transition: "all 0.2s" }}>
                      {isFr ? "Voir sur la plateforme →" : "View on platform →"}
                    </a>
                  </div>
                );
              })}
            </div>

            {/* Summary table */}
            <div style={{ background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 12, overflow: "hidden" }}>
              <div style={{ padding: "14px 20px", background: "var(--bg2)", borderBottom: "1px solid var(--border)", fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text3)", letterSpacing: "0.06em", textTransform: "uppercase" }}>
                {isFr ? "Résumé comparatif" : "Comparison summary"}
              </div>
              <div style={{ overflowX: "auto" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr 1fr 1fr 1fr 1fr", padding: "12px 20px", minWidth: 500, borderBottom: "1px solid var(--border)", fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text3)", letterSpacing: "0.06em", textTransform: "uppercase" }}>
                  <span>{isFr ? "Plateforme" : "Platform"}</span>
                  <span>{isFr ? "Prix" : "Price"}</span>
                  <span>{isFr ? "Écart" : "Diff."}</span>
                  <span>{isFr ? "Ventes" : "Sales"}</span>
                  <span>Score</span>
                  <span>{isFr ? "Tendance" : "Trend"}</span>
                </div>
                {matches.map((p, i) => {
                  const diff = p.price && bestPrice && p.price !== bestPrice
                    ? `+$${(p.price - bestPrice).toFixed(2)}`
                    : isFr ? "— réf." : "— ref.";
                  const isRef = p.price === bestPrice;
                  return (
                    <div key={p.id} style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr 1fr 1fr 1fr 1fr", padding: "14px 20px", minWidth: 500, borderBottom: i < matches.length - 1 ? "1px solid var(--border)" : undefined, alignItems: "center" }}>
                      <span style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--text)", fontWeight: 600, textTransform: "capitalize" }}>{p.platform}</span>
                      <span style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: isRef ? "var(--accent)" : "var(--text)", fontWeight: 700 }}>${p.price}</span>
                      <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: isRef ? "#16a34a" : "#dc2626" }}>{diff}</span>
                      <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text2)" }}>{p.sales_count.toLocaleString()}</span>
                      <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text2)" }}>{p.score ?? "—"}</span>
                      <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: p.trend === "up" ? "#16a34a" : p.trend === "down" ? "#dc2626" : "var(--text3)" }}>
                        {p.trend === "up" ? "↑" : p.trend === "down" ? "↓" : "→"} {p.trend_pct !== 0 ? `${p.trend_pct > 0 ? "+" : ""}${p.trend_pct}%` : "—"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}