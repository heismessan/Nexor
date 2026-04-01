"use client";

// import { useState } from "react";
import { useLocale } from "next-intl";

import { useEffect, useState } from "react";
import { paymentsApi } from "@/lib/api";
import PricingButtons from "@/components/landing/PricingButtons";

export default function Pricing() {

  
  const [variants, setVariants] = useState<any>(null);

  useEffect(() => {
    paymentsApi.getVariants()
      .then((data: any) => setVariants(data))
      .catch(console.error);
  }, []);




  const locale = useLocale();
  const isFr = locale === "fr";
  const [annual, setAnnual] = useState(false);

  const plans = [
    {
      key: "free",
      name: isFr ? "Gratuit" : "Free",
      price: 0,
      desc: isFr ? "Pour explorer et tester la plateforme." : "To explore and test the platform.",
      cta: isFr ? "Commencer gratuitement" : "Start for free",
      popular: false,
      features: [
        { text: isFr ? "50 produits/jour" : "50 products/day", ok: true  },
        { text: isFr ? "Top 10 par catégorie" : "Top 10 per category", ok: true  },
        { text: isFr ? "3 pays disponibles" : "3 countries", ok: true  },
        { text: isFr ? "Export CSV" : "CSV export", ok: false },
        { text: isFr ? "Comparaison avancée" : "Advanced comparison", ok: false },
        { text: isFr ? "Top Opportunités" : "Top Opportunities", ok: false },
      ],
    },
    {
      key: "starter",
      name: "Starter",
      price: annual ? 8 : 10,
      desc: isFr ? "Pour les vendeurs qui commencent à scaler." : "For sellers starting to scale.",
      cta: isFr ? "Choisir Starter" : "Choose Starter",
      popular: true,
      features: [
        { text: isFr ? "500 produits/jour" : "500 products/day", ok: true },
        { text: isFr ? "Toutes catégories" : "All categories", ok: true },
        { text: isFr ? "30 pays disponibles" : "30 countries", ok: true },
        { text: isFr ? "Export CSV" : "CSV export", ok: true },
        { text: isFr ? "Comparaison multi-plateformes" : "Cross-platform comparison", ok: true },
        { text: isFr ? "Top Opportunités" : "Top Opportunities", ok: false },
      ],
    },
    {
      key: "pro",
      name: "Pro",
      price: annual ? 14 : 17,
      desc: isFr ? "Pour les professionnels qui veulent tout." : "For professionals who want it all.",
      cta: isFr ? "Choisir Pro" : "Choose Pro",
      popular: false,
      features: [
        { text: isFr ? "Illimité" : "Unlimited", ok: true },
        { text: isFr ? "Toutes catégories" : "All categories", ok: true },
        { text: isFr ? "190+ pays" : "190+ countries", ok: true },
        { text: isFr ? "Export CSV avancé" : "Advanced CSV export", ok: true },
        { text: isFr ? "Comparaison avancée" : "Advanced comparison", ok: true },
        { text: isFr ? "Top Opportunités" : "Top Opportunities", ok: true },
        { text: isFr ? "Alertes prix + historique" : "Price alerts + history", ok: true },
        { text: isFr ? "Accès API" : "API access", ok: true },
        { text: "One-click Import", ok: true },
      ],
    },
  ];

  return (
    <>
      <style>{`
        .pricing-section {
          padding: 120px 40px; max-width: 1200px; margin: 0 auto;
        }
        .pricing-header {
          text-align: center; margin-bottom: 72px;
        }
        .pricing-toggle {
          display: inline-flex; align-items: center; gap: 16px;
          margin-top: 24px; font-family: var(--font-mono);
          font-size: 14px; color: var(--text2);
        }
        .toggle-track {
          width: 44px; height: 24px; border-radius: 12px;
          position: relative; cursor: pointer; transition: all 0.2s;
          border: 1px solid var(--border2);
        }
        .toggle-thumb {
          width: 16px; height: 16px; background: #fff;
          border-radius: 50%; position: absolute; top: 3px;
          transition: all 0.2s;
        }
        .pricing-grid {
          display: grid; grid-template-columns: repeat(3,1fr);
          gap: 24px; align-items: start;
        }
        .pricing-card {
          background: var(--bg2); border: 1px solid var(--border);
          border-radius: 16px; padding: 36px 32px; position: relative;
          transition: transform 0.2s;
        }
        .pricing-card-popular {
          background: var(--bg); border: 2px solid var(--accent);
          box-shadow: 0 8px 32px var(--accent-glow);
          transform: scale(1.03);
        }
        .pricing-popular-badge {
          position: absolute; top: -12px; left: 50%; transform: translateX(-50%);
          font-family: var(--font-mono); font-size: 10px; font-weight: 500;
          color: #fff; background: var(--accent);
          padding: 4px 14px; border-radius: 100px; white-space: nowrap;
          letter-spacing: 0.06em; text-transform: uppercase;
        }
        .pricing-plan-name {
          font-family: var(--font-mono); font-size: 11px; color: var(--text3);
          letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 20px;
        }
        .pricing-price {
          display: flex; align-items: baseline; gap: 4px; margin-bottom: 8px;
        }
        .pricing-amount {
          font-family: var(--font-display); font-size: 48px; font-weight: 700;
          color: var(--text); letter-spacing: -0.04em; line-height: 1;
        }
        .pricing-currency {
          font-family: var(--font-display); font-size: 20px; font-weight: 600;
          color: var(--text2); align-self: flex-start; margin-top: 8px;
        }
        .pricing-period {
          font-size: 13px; color: var(--text3);
          font-family: var(--font-mono); margin-bottom: 4px;
        }
        .pricing-desc {
          font-size: 13px; color: var(--text3); margin-bottom: 28px; line-height: 1.5;
        }
        .pricing-divider { height: 1px; background: var(--border); margin-bottom: 24px; }
        .pricing-features {
          list-style: none; display: flex; flex-direction: column;
          gap: 12px; margin-bottom: 32px;
        }
        .pricing-feature {
          display: flex; align-items: flex-start; gap: 10px;
          font-size: 14px; line-height: 1.5;
        }
        .pricing-btn {
          width: 100%; padding: 12px; border-radius: 8px; cursor: pointer;
          font-family: var(--font-body); font-size: 14px; font-weight: 600;
          transition: all 0.2s;
        }
        .pricing-btn-popular {
          background: var(--accent); color: #fff; border: none;
        }
        .pricing-btn-default {
          background: var(--bg); color: var(--text2);
          border: 1px solid var(--border2);
        }
        .pricing-trial-note {
          text-align: center; margin-top: 32px;
          font-family: var(--font-mono); font-size: 12px; color: var(--text3);
        }
        .pricing-trial-note span { color: var(--accent); }

        @media (max-width: 1024px) {
          .pricing-grid {
            grid-template-columns: 1fr !important;
            max-width: 440px; margin: 0 auto;
          }
          .pricing-card-popular { transform: none; }
        }
        @media (max-width: 768px) {
          .pricing-section { padding: 80px 20px; }
        }
      `}</style>

      <section className="pricing-section" id="pricing">
        <div className="pricing-header">
          <div style={{
            fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--accent)",
            letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 16,
          }}>
            {isFr ? "Tarifs" : "Pricing"}
          </div>
          <h2 style={{
            fontFamily: "var(--font-display)", fontSize: "clamp(32px,4vw,52px)",
            fontWeight: 700, lineHeight: 1.05, letterSpacing: "-0.03em",
            color: "var(--text)", marginBottom: 16,
          }}>
            {isFr ? "Simple. Transparent." : "Simple. Transparent."}{" "}
            <span style={{ color: "var(--accent)" }}>
              {isFr ? "Sans surprise." : "No surprises."}
            </span>
          </h2>
          <p style={{ fontSize: 17, color: "var(--text2)", lineHeight: 1.7 }}>
            {isFr
              ? "7 jours gratuits sans carte bancaire. Passez au niveau supérieur quand vous êtes prêt."
              : "7 days free without a credit card. Upgrade when you're ready."}
          </p>

          <div className="pricing-toggle">
            <span>{isFr ? "Mensuel" : "Monthly"}</span>
            <div
              className="toggle-track"
              onClick={() => setAnnual(!annual)}
              style={{ background: annual ? "var(--accent)" : "var(--surface2)" }}
            >
              <div className="toggle-thumb" style={{ left: annual ? 23 : 3 }} />
            </div>
            <span>{isFr ? "Annuel" : "Annual"}</span>
            <span style={{
              fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--accent)",
              background: "var(--accent-dim)", border: "1px solid rgba(249,115,22,0.2)",
              padding: "2px 8px", borderRadius: 100,
            }}>-20%</span>
          </div>
        </div>

        <div className="pricing-grid">
          {plans.map((plan) => (
            <div
              key={plan.key}
              className={`pricing-card ${plan.popular ? "pricing-card-popular" : ""}`}
            >
              {plan.popular && (
                <div className="pricing-popular-badge">
                  {isFr ? "Le plus populaire" : "Most popular"}
                </div>
              )}
              <div className="pricing-plan-name">{plan.name}</div>
              <div className="pricing-price">
                <span className="pricing-currency">€</span>
                <span className="pricing-amount">{plan.price}</span>
                <span className="pricing-period">{isFr ? "/mois" : "/month"}</span>
              </div>
              <div className="pricing-desc">{plan.desc}</div>
              <div className="pricing-divider" />
              <ul className="pricing-features">
                {plan.features.map((f) => (
                  <li key={f.text} className="pricing-feature" style={{ color: f.ok ? "var(--text2)" : "var(--text3)" }}>
                    <span style={{ color: f.ok ? "var(--accent)" : "var(--text3)", fontWeight: 700, flexShrink: 0 }}>
                      {f.ok ? "✓" : "✗"}
                    </span>
                    {f.text}
                  </li>
                ))}
              </ul>


              {plan.key === "free" && (
                <PricingButtons plan="free" billing={annual ? "yearly" : "monthly"} />
              )}
              {plan.key === "starter" && (
                <PricingButtons
                  plan="starter"
                  billing={annual ? "yearly" : "monthly"}
                  variantId={annual ? variants?.starter?.yearly : variants?.starter?.monthly}
                />
              )}
              {plan.key === "pro" && (
                <PricingButtons
                  plan="pro"
                  billing={annual ? "yearly" : "monthly"}
                  variantId={annual ? variants?.pro?.yearly : variants?.pro?.monthly}
                />
              )}



            </div>
          ))}
        </div>

        <p className="pricing-trial-note">
          <span>✓</span>{" "}
          {isFr
            ? "7 jours gratuits sans carte bancaire — Remboursement unique sous 72h après le premier paiement"
            : "7 days free without credit card — One-time refund within 72h after first payment"}
        </p>
      </section>
    </>
  );
}