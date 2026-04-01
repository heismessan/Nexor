"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useLocale } from "next-intl";
import { useAuth } from "@/lib/auth";
import DashboardLayout from "@/components/layout/DashboardLayout";

interface Product {
  id: string;
  title: string;
  platform: string;
  url?: string;
  image_url?: string;
  category?: string;
  price?: number;
  currency: string;
  sales_count: number;
  rating?: number;
  reviews_count: number;
  score?: number;
  margin_estimate?: number;
  trend: string;
  trend_pct: number;
  scraped_at: string;
}

interface StoreConnection {
  id: string;
  store_type: string;
  store_name: string;
  shop_domain?: string;
}

export default function ProductDetailPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const locale = useLocale();
  const isFr = locale === "fr";
  const productId = params.id as string;

  const [product, setProduct]     = useState<Product | null>(null);
  const [stores, setStores]       = useState<StoreConnection[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  // Import form
  const [selectedStore, setSelectedStore] = useState("");
  const [customTitle, setCustomTitle]     = useState("");
  const [customPrice, setCustomPrice]     = useState("");
  const [tags, setTags]                   = useState("");
  const [importing, setImporting]         = useState(false);
  const [importResult, setImportResult]   = useState<any>(null);
  const [importError, setImportError]     = useState<string | null>(null);

  // Connect store form
  const [showConnectForm, setShowConnectForm] = useState(false);
  const [connectType, setConnectType]         = useState("shopify");
  const [connectToken, setConnectToken]       = useState("");
  const [connectDomain, setConnectDomain]     = useState("");
  const [connectName, setConnectName]         = useState("");
  const [connecting, setConnecting]           = useState(false);

  const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

  useEffect(() => {
    if (!loading && !user) router.push(`/${locale}/auth`);
  }, [user, loading, locale, router]);

  useEffect(() => {
    if (!user || !productId) return;
    Promise.all([
      fetch(`${API}/imports/product/${productId}`, { credentials: "include" }).then(r => r.json()),
      fetch(`${API}/imports/stores`, { credentials: "include" }).then(r => r.json()),
    ]).then(([prod, storeList]) => {
      setProduct(prod);
      setCustomTitle(prod.title || "");
      setCustomPrice(String(prod.price || ""));
      setStores(Array.isArray(storeList) ? storeList : []);
    }).catch(console.error)
      .finally(() => setDataLoading(false));
  }, [user, productId]);

  const handleImport = async () => {
    if (!selectedStore || !customTitle || !customPrice) return;
    setImporting(true);
    setImportError(null);
    setImportResult(null);
    try {
      const res = await fetch(`${API}/imports/product`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id:          productId,
          store_connection_id: selectedStore,
          custom_title:        customTitle,
          custom_price:        parseFloat(customPrice),
          tags,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Erreur lors de l'import.");
      setImportResult(data);
    } catch (err: any) {
      setImportError(err.message);
    } finally {
      setImporting(false);
    }
  };

  const handleConnectStore = async () => {
    setConnecting(true);
    try {
      const res = await fetch(`${API}/imports/stores`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          store_type:   connectType,
          access_token: connectToken,
          shop_domain:  connectDomain,
          store_name:   connectName || connectType,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail);
      // Rafraîchir la liste
      const storeList = await fetch(`${API}/imports/stores`, { credentials: "include" }).then(r => r.json());
      setStores(Array.isArray(storeList) ? storeList : []);
      setShowConnectForm(false);
      setConnectToken(""); setConnectDomain(""); setConnectName("");
    } catch (err: any) {
      alert(err.message);
    } finally {
      setConnecting(false);
    }
  };

  if (loading || dataLoading) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 32, height: 32, border: "2px solid var(--border2)", borderTopColor: "var(--accent)", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  if (!user || !product) return null;

  const isPro = user.plan !== "free";
  const scoreColor = (s: number) => s >= 90 ? "#16a34a" : s >= 80 ? "var(--accent)" : s >= 70 ? "#ca8a04" : "var(--text3)";
  const storeIcon  = (t: string) => t === "shopify" ? "🛍️" : t === "etsy" ? "🧵" : "📦";

  return (
    <DashboardLayout>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`} 
        {`
            @keyframes spin{to{transform:rotate(360deg)}}

            @media (max-width: 768px) {
                .product-stats-grid {
                grid-template-columns: repeat(2, 1fr) !important;
                }
            }
            @media (max-width: 480px) {
                .product-stats-grid {
                grid-template-columns: 1fr 1fr !important;
                }
            }
            `}
      </style>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>

        {/* Back */}
        <button onClick={() => router.back()} style={{ background: "none", border: "none", fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text3)", cursor: "pointer", marginBottom: 24, display: "flex", alignItems: "center", gap: 6 }}>
          ← {isFr ? "Retour aux produits" : "Back to products"}
        </button>

        <div style={{display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 28, alignItems: "start", }}>
          {/* LEFT — Infos produit */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

            {/* Product card */}
            <div style={{ background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 16, overflow: "hidden" }}>
              {product.image_url ? (
                <img src={product.image_url} alt={product.title} style={{ width: "100%", height: 220, objectFit: "cover" }} />
              ) : (
                <div style={{ width: "100%", height: 220, background: "var(--bg2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 64 }}>📦</div>
              )}
              <div style={{ padding: "24px 24px 28px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, padding: "3px 10px", borderRadius: 100, background: "var(--bg2)", color: "var(--text3)", border: "1px solid var(--border)", textTransform: "capitalize" }}>
                    {product.platform}
                  </span>
                  {product.category && (
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, padding: "3px 10px", borderRadius: 100, background: "var(--accent-dim)", color: "var(--accent)", border: "1px solid rgba(249,115,22,0.15)" }}>
                      {product.category}
                    </span>
                  )}
                </div>
                <h1 style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 700, color: "var(--text)", letterSpacing: "-0.02em", marginBottom: 16, lineHeight: 1.3 }}>
                  {product.title}
                </h1>

                {/* Stats grid */}
                <div className="product-stats-grid" style={{ display: "grid",  gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
                  {[
                    { label: isFr ? "Prix" : "Price",       value: product.price ? `$${product.price}` : "—" },
                    { label: isFr ? "Ventes" : "Sales",     value: product.sales_count.toLocaleString() },
                    { label: isFr ? "Note" : "Rating",      value: product.rating ? `${product.rating}/5` : "—" },
                    { label: isFr ? "Avis" : "Reviews",     value: product.reviews_count.toLocaleString() },
                    { label: isFr ? "Marge est." : "Est. margin", value: product.margin_estimate ? `${product.margin_estimate}%` : "—" },
                    { label: isFr ? "Tendance" : "Trend",   value: `${product.trend_pct > 0 ? "+" : ""}${product.trend_pct}%` },
                  ].map(({ label, value }) => (
                    <div key={label} style={{ background: "var(--bg2)", borderRadius: 8, padding: "12px 14px", border: "1px solid var(--border)" }}>
                      <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text3)", marginBottom: 4 }}>{label}</div>
                      <div style={{ fontFamily: "var(--font-mono)", fontSize: 14, fontWeight: 700, color: "var(--text)" }}>{value}</div>
                    </div>
                  ))}
                </div>

                {/* Score */}
                {product.score && (
                  <div style={{ marginTop: 16, padding: "14px 16px", background: "var(--bg2)", borderRadius: 10, border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text2)" }}>
                      {isFr ? "Score opportunité" : "Opportunity score"}
                    </span>
                    <span style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 700, color: scoreColor(product.score) }}>
                      {product.score}/100
                    </span>
                  </div>
                )}

                {/* View on platform */}
                {product.url && (
                  <a href={product.url} target="_blank" rel="noopener noreferrer" style={{ display: "block", marginTop: 16, textAlign: "center", padding: "10px", background: "var(--bg2)", border: "1px solid var(--border2)", borderRadius: 8, fontSize: 13, color: "var(--text2)", textDecoration: "none", fontFamily: "var(--font-mono)", transition: "all 0.2s" }}>
                    {isFr ? `Voir sur ${product.platform} →` : `View on ${product.platform} →`}
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT — One-click Import */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

            {/* Paywall */}
            {!isPro ? (
              <div style={{ background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 16, padding: "40px 28px", textAlign: "center" }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>🚀</div>
                <h2 style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 700, color: "var(--text)", marginBottom: 8 }}>
                  One-click Import
                </h2>
                <p style={{ fontSize: 14, color: "var(--text3)", marginBottom: 24, lineHeight: 1.6 }}>
                  {isFr
                    ? "Importez ce produit directement dans votre boutique. Disponible sur les plans Starter et Pro."
                    : "Import this product directly to your store. Available on Starter and Pro plans."}
                </p>
                <a href={`/${locale}/dashboard/upgrade`} style={{ display: "inline-block", padding: "12px 28px", background: "var(--accent)", color: "#fff", borderRadius: 10, fontFamily: "var(--font-body)", fontSize: 14, fontWeight: 700, textDecoration: "none" }}>
                  {isFr ? "Débloquer l'import →" : "Unlock import →"}
                </a>
              </div>
            ) : (
              <>
                {/* Import success */}
                {importResult && (
                  <div style={{ background: "rgba(22,163,74,0.08)", border: "1px solid rgba(22,163,74,0.2)", borderRadius: 12, padding: "20px 24px" }}>
                    <div style={{ fontFamily: "var(--font-display)", fontSize: 16, fontWeight: 600, color: "#16a34a", marginBottom: 8 }}>
                      ✓ {isFr ? "Produit importé avec succès !" : "Product imported successfully!"}
                    </div>
                    {importResult.url && (
                      <a href={importResult.url} target="_blank" rel="noopener noreferrer" style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "#16a34a", textDecoration: "none" }}>
                        {isFr ? "Voir dans la boutique →" : "View in store →"}
                      </a>
                    )}
                  </div>
                )}

                {/* Import form */}
                <div style={{ background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 16, padding: "28px 24px" }}>
                  <div style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 700, color: "var(--text)", marginBottom: 6 }}>
                    🚀 One-click Import
                  </div>
                  <p style={{ fontSize: 13, color: "var(--text3)", marginBottom: 24 }}>
                    {isFr
                      ? "Personnalisez et importez ce produit dans votre boutique."
                      : "Customize and import this product to your store."}
                  </p>

                  <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

                    {/* Store selector */}
                    <div>
                      <label style={{ display: "block", fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text3)", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 8 }}>
                        {isFr ? "BOUTIQUE DESTINATION" : "DESTINATION STORE"}
                      </label>
                      {stores.length === 0 ? (
                        <div style={{ padding: "14px", background: "var(--bg2)", border: "1px dashed var(--border2)", borderRadius: 8, textAlign: "center" }}>
                          <p style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text3)", marginBottom: 10 }}>
                            {isFr ? "Aucune boutique connectée" : "No store connected"}
                          </p>
                          <button onClick={() => setShowConnectForm(true)} style={{ padding: "8px 16px", background: "var(--accent)", color: "#fff", border: "none", borderRadius: 6, fontFamily: "var(--font-body)", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                            + {isFr ? "Connecter une boutique" : "Connect a store"}
                          </button>
                        </div>
                      ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                          {stores.map(s => (
                            <div key={s.id} onClick={() => setSelectedStore(s.id)} style={{
                              display: "flex", alignItems: "center", gap: 12, padding: "12px 16px",
                              background: selectedStore === s.id ? "var(--accent-dim)" : "var(--bg2)",
                              border: `1px solid ${selectedStore === s.id ? "rgba(249,115,22,0.3)" : "var(--border)"}`,
                              borderRadius: 8, cursor: "pointer", transition: "all 0.2s",
                            }}>
                              <span style={{ fontSize: 20 }}>{storeIcon(s.store_type)}</span>
                              <div>
                                <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text)" }}>{s.store_name}</div>
                                {s.shop_domain && <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text3)" }}>{s.shop_domain}</div>}
                              </div>
                              {selectedStore === s.id && <span style={{ marginLeft: "auto", color: "var(--accent)", fontWeight: 700 }}>✓</span>}
                            </div>
                          ))}
                          <button onClick={() => setShowConnectForm(!showConnectForm)} style={{ padding: "8px", background: "transparent", border: "1px dashed var(--border2)", borderRadius: 8, fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text3)", cursor: "pointer" }}>
                            + {isFr ? "Ajouter une boutique" : "Add a store"}
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Connect store form */}
                    {showConnectForm && (
                      <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: 10, padding: "20px" }}>
                        <div style={{ fontFamily: "var(--font-display)", fontSize: 14, fontWeight: 600, color: "var(--text)", marginBottom: 16 }}>
                          {isFr ? "Connecter une boutique" : "Connect a store"}
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                          <select value={connectType} onChange={e => setConnectType(e.target.value)} style={{ padding: "9px 12px", background: "var(--bg)", border: "1px solid var(--border2)", borderRadius: 6, fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text2)", outline: "none" }}>
                            <option value="shopify">🛍️ Shopify</option>
                            <option value="etsy">🧵 Etsy</option>
                            <option value="ebay">📦 eBay</option>
                          </select>
                          <input placeholder={connectType === "shopify" ? "monshop.myshopify.com" : connectType === "etsy" ? "Shop ID" : "eBay User ID"} value={connectDomain} onChange={e => setConnectDomain(e.target.value)} style={{ padding: "9px 12px", background: "var(--bg)", border: "1px solid var(--border2)", borderRadius: 6, fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text)", outline: "none" }} />
                          <input placeholder={isFr ? "Access Token / Clé API" : "Access Token / API Key"} value={connectToken} onChange={e => setConnectToken(e.target.value)} style={{ padding: "9px 12px", background: "var(--bg)", border: "1px solid var(--border2)", borderRadius: 6, fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text)", outline: "none" }} />
                          <input placeholder={isFr ? "Nom de la boutique" : "Store name"} value={connectName} onChange={e => setConnectName(e.target.value)} style={{ padding: "9px 12px", background: "var(--bg)", border: "1px solid var(--border2)", borderRadius: 6, fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text)", outline: "none" }} />
                          <div style={{ display: "flex", gap: 8 }}>
                            <button onClick={handleConnectStore} disabled={connecting || !connectToken} style={{ flex: 1, padding: "9px", background: "var(--accent)", color: "#fff", border: "none", borderRadius: 6, fontFamily: "var(--font-body)", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                              {connecting ? "…" : (isFr ? "Connecter" : "Connect")}
                            </button>
                            <button onClick={() => setShowConnectForm(false)} style={{ padding: "9px 14px", background: "var(--bg)", border: "1px solid var(--border2)", borderRadius: 6, fontFamily: "var(--font-body)", fontSize: 13, color: "var(--text2)", cursor: "pointer" }}>
                              {isFr ? "Annuler" : "Cancel"}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Title */}
                    <div>
                      <label style={{ display: "block", fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text3)", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 8 }}>
                        TITRE
                      </label>
                      <input value={customTitle} onChange={e => setCustomTitle(e.target.value)} style={{ width: "100%", padding: "10px 14px", background: "var(--bg2)", border: "1px solid var(--border2)", borderRadius: 8, fontFamily: "var(--font-body)", fontSize: 14, color: "var(--text)", outline: "none" }} />
                    </div>

                    {/* Price */}
                    <div>
                      <label style={{ display: "block", fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text3)", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 8 }}>
                        {isFr ? "PRIX DE REVENTE ($)" : "RESALE PRICE ($)"}
                      </label>
                      <input type="number" value={customPrice} onChange={e => setCustomPrice(e.target.value)} style={{ width: "100%", padding: "10px 14px", background: "var(--bg2)", border: "1px solid var(--border2)", borderRadius: 8, fontFamily: "var(--font-mono)", fontSize: 14, color: "var(--text)", outline: "none" }} />
                    </div>

                    {/* Tags */}
                    <div>
                      <label style={{ display: "block", fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text3)", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 8 }}>
                        {isFr ? "TAGS (séparés par virgule)" : "TAGS (comma separated)"}
                      </label>
                      <input value={tags} onChange={e => setTags(e.target.value)} placeholder={isFr ? "ex: electronics, wireless, trending" : "e.g: electronics, wireless, trending"} style={{ width: "100%", padding: "10px 14px", background: "var(--bg2)", border: "1px solid var(--border2)", borderRadius: 8, fontFamily: "var(--font-body)", fontSize: 13, color: "var(--text)", outline: "none" }} />
                    </div>

                    {/* Error */}
                    {importError && (
                      <div style={{ padding: "10px 14px", background: "rgba(220,38,38,0.06)", border: "1px solid rgba(220,38,38,0.2)", borderRadius: 8, fontFamily: "var(--font-mono)", fontSize: 12, color: "#dc2626" }}>
                        ⚠ {importError}
                      </div>
                    )}

                    {/* Submit */}
                    <button
                      onClick={handleImport}
                      disabled={importing || !selectedStore || !customTitle || !customPrice}
                      style={{
                        width: "100%", padding: "13px", background: "var(--accent)",
                        color: "#fff", border: "none", borderRadius: 10,
                        fontFamily: "var(--font-body)", fontSize: 15, fontWeight: 700,
                        cursor: importing || !selectedStore || !customTitle || !customPrice ? "not-allowed" : "pointer",
                        opacity: importing || !selectedStore || !customTitle || !customPrice ? 0.6 : 1,
                        transition: "all 0.2s", boxShadow: "0 4px 16px var(--accent-glow)",
                        display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                      }}
                    >
                      {importing ? (
                        <><span style={{ width: 16, height: 16, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.8s linear infinite", display: "inline-block" }} />{isFr ? "Import en cours…" : "Importing…"}</>
                      ) : (
                        `↑ ${isFr ? "Importer vers" : "Import to"} ${stores.find(s => s.id === selectedStore)?.store_name || "..."}`
                      )}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}