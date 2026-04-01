"use client";

import { useEffect, useState, useCallback } from "react";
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
  trend: string;
  trend_pct: number;
  rating?: number;
  image_url?: string;
}

interface Kpis {
  total_products: number;
  avg_score?: number;
  avg_price?: number;
  avg_rating?: number;
  avg_margin?: number;
}

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const locale = useLocale();
  const isFr = locale === "fr";

  const [kpis, setKpis]             = useState<Kpis | null>(null);
  const [products, setProducts]     = useState<Product[]>([]);
  const [total, setTotal]           = useState(0);
  const [pages, setPages]           = useState(1);
  const [page, setPage]             = useState(1);
  const [dataLoading, setDataLoading] = useState(true);

  // Filters
  const [search,    setSearch]    = useState("");
  const [platform,  setPlatform]  = useState("");
  const [sortBy,    setSortBy]    = useState("score");

  useEffect(() => {
    if (!loading && !user) router.push(`/${locale}/auth`);
  }, [user, loading, locale, router]);

  const fetchData = useCallback(async () => {
    if (!user) return;
    setDataLoading(true);
    try {
      const [kpiData, productData]: any = await Promise.all([
        productsApi.getKpis(),
        productsApi.getProducts({
          search:   search || undefined,
          platform: platform || undefined,
          sort_by:  sortBy,
          page,
          per_page: 20,
        }),
      ]);
      setKpis(kpiData);
      setProducts(productData.items);
      setTotal(productData.total);
      setPages(productData.pages);
    } catch (e) {
      console.error(e);
    } finally {
      setDataLoading(false);
    }
  }, [user, search, platform, sortBy, page]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Export CSV
  const exportCsv = () => {
    if (!products.length) return;
    const headers = ["Produit", "Plateforme", "Prix", "Ventes", "Score", "Tendance"];
    const rows = products.map(p => [
      `"${p.title}"`, p.platform,
      p.price ?? "—", p.sales_count,
      p.score ?? "—", `${p.trend_pct > 0 ? "+" : ""}${p.trend_pct}%`,
    ]);
    const csv = [headers, ...rows].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "nexor-products.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg)" }}>
      <div style={{ width: 40, height: 40, border: "3px solid var(--border2)", borderTopColor: "var(--accent)", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  if (!user) return null;

  const trendColor = (t: string) => t === "up" ? "#16a34a" : t === "down" ? "#dc2626" : "var(--text3)";
  const trendIcon  = (t: string) => t === "up" ? "↑" : t === "down" ? "↓" : "→";

  return (
    <DashboardLayout>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .dash-table-row:hover { background: var(--bg2) !important; }
        .dash-page-btn:hover { background: var(--accent-dim) !important; border-color: var(--accent) !important; color: var(--accent) !important; }
        select option { background: var(--bg); color: var(--text); }
      `}</style>

      <div style={{ maxWidth: 1400, margin: "0 auto" }}>

        {/* KPI Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12, marginBottom: 24 }}>
          {[
            { labelFr: "Total Produits", labelEn: "Total Products", value: kpis ? String(kpis.total_products) : "—", sub: "" },
            { labelFr: "Score Moyen",    labelEn: "Avg Score",      value: kpis?.avg_score   ? String(kpis.avg_score)   : "—", sub: isFr ? "Sur 100" : "Out of 100" },
            { labelFr: "Prix Moyen",     labelEn: "Avg Price",      value: kpis?.avg_price   ? `$${kpis.avg_price}`     : "—", sub: "USD" },
            { labelFr: "Note Moyenne",   labelEn: "Avg Rating",     value: kpis?.avg_rating  ? String(kpis.avg_rating)  : "—", sub: isFr ? "Sur 5" : "Out of 5" },
            { labelFr: "Marge Moyenne",  labelEn: "Avg Margin",     value: kpis?.avg_margin  ? `${kpis.avg_margin}%`    : "—", sub: isFr ? "% Estimée" : "% Est." },
          ].map((kpi, i) => (
            <div key={i} style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: 12, padding: "16px 20px" }}>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text3)", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 8 }}>
                {isFr ? kpi.labelFr : kpi.labelEn}
              </div>
              <div style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 700, color: "var(--text)", letterSpacing: "-0.02em", marginBottom: 4 }}>
                {dataLoading ? "…" : kpi.value}
              </div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text3)" }}>{kpi.sub}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
          <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
            <input
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder={isFr ? "Rechercher un produit..." : "Search a product..."}
              style={{ width: "100%", padding: "9px 14px 9px 36px", background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: 8, fontFamily: "var(--font-body)", fontSize: 13, color: "var(--text)", outline: "none" }}
            />
            <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 14, color: "var(--text3)" }}>🔍</span>
          </div>

          <select value={platform} onChange={e => { setPlatform(e.target.value); setPage(1); }}
            style={{ padding: "9px 14px", background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: 8, fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text2)", outline: "none", cursor: "pointer" }}>
            <option value="">{isFr ? "Toutes les plateformes" : "All platforms"}</option>
            {["amazon","ebay","etsy","aliexpress","shopify","walmart"].map(p => (
              <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
            ))}
          </select>

          <select value={sortBy} onChange={e => { setSortBy(e.target.value); setPage(1); }}
            style={{ padding: "9px 14px", background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: 8, fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text2)", outline: "none", cursor: "pointer" }}>
            <option value="score">{isFr ? "Meilleur score" : "Best score"}</option>
            <option value="rating">{isFr ? "Meilleure note" : "Best rating"}</option>
            <option value="sales">{isFr ? "Plus vendus" : "Best sellers"}</option>
            <option value="price">{isFr ? "Prix croissant" : "Price asc."}</option>
          </select>

          <button onClick={exportCsv} disabled={!products.length}
            style={{ padding: "9px 16px", background: "var(--bg)", border: "1px solid var(--border2)", borderRadius: 8, fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text2)", cursor: products.length ? "pointer" : "not-allowed", display: "flex", alignItems: "center", gap: 6, opacity: products.length ? 1 : 0.5 }}>
            📤 {isFr ? "Export CSV" : "Export CSV"}
          </button>
        </div>

        {/* Table */}
        <div style={{ background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 12, overflow: "hidden" }}>
          <div style={{ overflowX: "auto" }}>
            {/* Header */}
            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 1fr", padding: "12px 20px", minWidth: 600, background: "var(--bg2)", borderBottom: "1px solid var(--border)", fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text3)", letterSpacing: "0.06em", textTransform: "uppercase" }}>
              <span>{isFr ? "Produit" : "Product"}</span>
              <span>{isFr ? "Plateforme" : "Platform"}</span>
              <span>{isFr ? "Prix" : "Price"}</span>
              <span>{isFr ? "Ventes" : "Sales"}</span>
              <span>Score</span>
              <span>{isFr ? "Tendance" : "Trend"}</span>
            </div>

            {/* Rows */}
            {dataLoading ? (
              <div style={{ padding: "40px 20px", textAlign: "center" }}>
                <div style={{ width: 32, height: 32, border: "2px solid var(--border2)", borderTopColor: "var(--accent)", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto" }} />
              </div>
            ) : products.length === 0 ? (
              <div style={{ padding: "60px 20px", textAlign: "center" }}>
                <div style={{ fontSize: 40, marginBottom: 16 }}>📦</div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 600, color: "var(--text)", marginBottom: 8 }}>
                  {isFr ? "Aucun produit trouvé" : "No products found"}
                </div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text3)" }}>
                  {isFr ? "Les données arrivent bientôt — le scraping est en cours de configuration." : "Data coming soon — scraping is being configured."}
                </div>
              </div>
            ) : (
              products.map((p, i) => (
                <div key={p.id} className="dash-table-row" onClick={() => router.push(`/${locale}/dashboard/product/${p.id}`)} style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 1fr", padding: "14px 20px", minWidth: 600, borderBottom: i < products.length - 1 ? "1px solid var(--border)" : undefined, alignItems: "center", transition: "background 0.15s" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    {p.image_url ? (
                      <img src={p.image_url} alt="" style={{ width: 32, height: 32, borderRadius: 6, objectFit: "cover", border: "1px solid var(--border)" }} />
                    ) : (
                      <div style={{ width: 32, height: 32, borderRadius: 6, background: "var(--bg2)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>📦</div>
                    )}
                    <span style={{ fontSize: 13, fontWeight: 500, color: "var(--text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.title}</span>
                  </div>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text3)", textTransform: "capitalize" }}>{p.platform}</span>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text)", fontWeight: 600 }}>
                    {p.price ? `${p.currency === "USD" ? "$" : "€"}${p.price}` : "—"}
                  </span>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text2)" }}>
                    {p.sales_count.toLocaleString()}
                  </span>
                  <div>
                    {p.score ? (
                      <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, padding: "3px 8px", borderRadius: 100, background: p.score >= 80 ? "rgba(22,163,74,0.1)" : p.score >= 60 ? "var(--accent-dim)" : "var(--bg2)", color: p.score >= 80 ? "#16a34a" : p.score >= 60 ? "var(--accent)" : "var(--text3)", border: `1px solid ${p.score >= 80 ? "rgba(22,163,74,0.2)" : p.score >= 60 ? "rgba(249,115,22,0.2)" : "var(--border)"}` }}>
                        {p.score}
                      </span>
                    ) : "—"}
                  </div>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: trendColor(p.trend), fontWeight: 600 }}>
                    {trendIcon(p.trend)} {p.trend_pct !== 0 ? `${p.trend_pct > 0 ? "+" : ""}${p.trend_pct}%` : "—"}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Pagination */}
        {pages > 1 && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 20 }}>
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="dash-page-btn"
              style={{ width: 32, height: 32, borderRadius: 6, border: "1px solid var(--border)", background: "var(--bg2)", color: "var(--text2)", cursor: page === 1 ? "not-allowed" : "pointer", opacity: page === 1 ? 0.5 : 1, fontFamily: "var(--font-mono)", fontSize: 12 }}>
              ←
            </button>
            {Array.from({ length: Math.min(5, pages) }, (_, i) => i + 1).map(n => (
              <button key={n} onClick={() => setPage(n)}
                className="dash-page-btn"
                style={{ width: 32, height: 32, borderRadius: 6, border: "1px solid var(--border)", background: page === n ? "var(--accent)" : "var(--bg2)", color: page === n ? "#fff" : "var(--text2)", cursor: "pointer", fontFamily: "var(--font-mono)", fontSize: 12, transition: "all 0.2s" }}>
                {n}
              </button>
            ))}
            <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages}
              className="dash-page-btn"
              style={{ width: 32, height: 32, borderRadius: 6, border: "1px solid var(--border)", background: "var(--bg2)", color: "var(--text2)", cursor: page === pages ? "not-allowed" : "pointer", opacity: page === pages ? 0.5 : 1, fontFamily: "var(--font-mono)", fontSize: 12 }}>
              →
            </button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}