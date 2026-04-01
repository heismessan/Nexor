"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { useAuth } from "@/lib/auth";
import { paymentsApi } from "@/lib/api";
import DashboardLayout from "@/components/layout/DashboardLayout";

export default function UpgradePage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const locale = useLocale();
  const isFr = locale === "fr";
  const [variants, setVariants] = useState<any>(null);
  const [annual, setAnnual] = useState(false);
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) router.push(`/${locale}/auth`);
  }, [user, loading, locale, router]);

  useEffect(() => {
    paymentsApi.getVariants()
      .then((data: any) => setVariants(data))
      .catch(console.error);
  }, []);

  const handleUpgrade = async (plan: "starter" | "pro") => {
    if (!variants || !user) return;
    const variantId = annual
      ? variants[plan]?.yearly
      : variants[plan]?.monthly;
    if (!variantId) return;

    setLoadingPlan(plan);
    try {
      const redirect = `${window.location.origin}/${locale}/dashboard`;
      const data: any = await paymentsApi.createCheckout(variantId, redirect);
      if (data?.checkout_url) {
        window.location.href = data.checkout_url;
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingPlan(null);
    }
  };

  if (loading || !user) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 32, height: 32, border: "2px solid var(--border2)", borderTopColor: "var(--accent)", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  const plans = [
    {
      key: "starter" as const,
      name: "Starter",
      monthlyPrice: 10,
      yearlyPrice: 8,
      desc: isFr ? "Pour les vendeurs qui commencent à scaler." : "For sellers starting to scale.",
      features: [
        isFr ? "500 produits/jour" : "500 products/day",
        isFr ? "Toutes catégories" : "All categories",
        isFr ? "30 pays disponibles" : "30 countries",
        isFr ? "Export CSV" : "CSV export",
        isFr ? "Comparaison multi-plateformes" : "Cross-platform comparison",
      ],
      color: "var(--accent)",
      popular: true,
    },
    {
      key: "pro" as const,
      name: "Pro",
      monthlyPrice: 17,
      yearlyPrice: 14,
      desc: isFr ? "Pour les professionnels qui veulent tout." : "For professionals who want it all.",
      features: [
        isFr ? "Illimité" : "Unlimited",
        isFr ? "190+ pays" : "190+ countries",
        isFr ? "Export CSV avancé" : "Advanced CSV",
        isFr ? "Top Opportunités" : "Top Opportunities",
        isFr ? "Alertes prix + historique" : "Price alerts + history",
        isFr ? "Accès API" : "API access",
        "One-click Import",
      ],
      color: "#16a34a",
      popular: false,
    },
  ];

  return (
    <DashboardLayout>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <div style={{ maxWidth: 800, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ marginBottom: 32, textAlign: "center" }}>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 700, letterSpacing: "-0.03em", color: "var(--text)", marginBottom: 8 }}>
            ⭐ {isFr ? "Passez au niveau supérieur" : "Upgrade your plan"}
          </h1>
          <p style={{ fontSize: 15, color: "var(--text3)" }}>
            {isFr
              ? "Débloquez toutes les fonctionnalités et boostez votre business."
              : "Unlock all features and boost your business."}
          </p>
        </div>

        {/* Billing toggle */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16, marginBottom: 32, fontFamily: "var(--font-mono)", fontSize: 14, color: "var(--text2)" }}>
          <span>{isFr ? "Mensuel" : "Monthly"}</span>
          <div onClick={() => setAnnual(!annual)} style={{
            width: 44, height: 24, background: annual ? "var(--accent)" : "var(--surface2)",
            border: "1px solid var(--border2)", borderRadius: 12,
            position: "relative", cursor: "pointer", transition: "all 0.2s",
          }}>
            <div style={{
              width: 16, height: 16, background: "#fff", borderRadius: "50%",
              position: "absolute", top: 3, left: annual ? 23 : 3, transition: "all 0.2s",
            }} />
          </div>
          <span>{isFr ? "Annuel" : "Annual"}</span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--accent)", background: "var(--accent-dim)", border: "1px solid rgba(249,115,22,0.2)", padding: "2px 8px", borderRadius: 100 }}>
            -20%
          </span>
        </div>

        {/* Plans */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24 }}>
          {plans.filter(p => p.key !== user.plan).map((plan) => (
            <div key={plan.key} style={{
              background: "var(--bg)",
              border: `2px solid ${plan.color}30`,
              borderRadius: 16, padding: "32px 28px",
              position: "relative",
            }}>
              {plan.popular && (
                <div style={{
                  position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)",
                  background: "var(--accent)", color: "#fff",
                  fontFamily: "var(--font-mono)", fontSize: 10,
                  padding: "4px 14px", borderRadius: 100, whiteSpace: "nowrap",
                  letterSpacing: "0.06em", textTransform: "uppercase",
                }}>
                  {isFr ? "Recommandé" : "Recommended"}
                </div>
              )}

              <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text3)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 16 }}>
                {plan.name}
              </div>

              <div style={{ display: "flex", alignItems: "baseline", gap: 4, marginBottom: 8 }}>
                <span style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 600, color: "var(--text2)" }}>€</span>
                <span style={{ fontFamily: "var(--font-display)", fontSize: 48, fontWeight: 700, color: "var(--text)", letterSpacing: "-0.04em", lineHeight: 1 }}>
                  {annual ? plan.yearlyPrice : plan.monthlyPrice}
                </span>
                <span style={{ fontSize: 13, color: "var(--text3)", fontFamily: "var(--font-mono)" }}>
                  {isFr ? "/mois" : "/month"}
                </span>
              </div>

              {annual && (
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--accent)", marginBottom: 8 }}>
                  {isFr ? `Soit €${plan.yearlyPrice * 12}/an` : `€${plan.yearlyPrice * 12}/year`}
                </div>
              )}

              <div style={{ fontSize: 13, color: "var(--text3)", marginBottom: 24, lineHeight: 1.5 }}>
                {plan.desc}
              </div>

              <div style={{ height: 1, background: "var(--border)", marginBottom: 20 }} />

              <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 10, marginBottom: 28 }}>
                {plan.features.map((f) => (
                  <li key={f} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 14, color: "var(--text2)" }}>
                    <span style={{ color: plan.color, fontWeight: 700 }}>✓</span>
                    {f}
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleUpgrade(plan.key)}
                disabled={loadingPlan === plan.key}
                style={{
                  width: "100%", padding: "13px 0",
                  background: plan.key === "starter" ? "var(--accent)" : "#16a34a",
                  color: "#fff", border: "none", borderRadius: 10,
                  fontFamily: "var(--font-body)", fontSize: 15, fontWeight: 700,
                  cursor: loadingPlan ? "not-allowed" : "pointer",
                  opacity: loadingPlan === plan.key ? 0.7 : 1,
                  transition: "all 0.2s",
                  boxShadow: `0 4px 16px ${plan.color}30`,
                }}
              >
                {loadingPlan === plan.key
                  ? (isFr ? "Redirection…" : "Redirecting…")
                  : (isFr ? `Passer au ${plan.name}` : `Upgrade to ${plan.name}`)}
              </button>
            </div>
          ))}
        </div>

        {/* Refund note */}
        <div style={{ marginTop: 24, textAlign: "center", fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text3)" }}>
          <span style={{ color: "var(--accent)" }}>✓</span>{" "}
          {isFr
            ? "7 jours gratuits — Remboursement unique sous 72h après le premier paiement"
            : "7 days free — One-time refund within 72h after first payment"}
        </div>

        {/* Back */}
        <div style={{ marginTop: 20, textAlign: "center" }}>
          <button onClick={() => router.back()} style={{ background: "none", border: "none", fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text3)", cursor: "pointer" }}>
            ← {isFr ? "Retour" : "Back"}
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}