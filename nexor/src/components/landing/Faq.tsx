"use client";

import { useState } from "react";
import { useLocale } from "next-intl";

export default function Faq() {
  const locale = useLocale();
  const isFr = locale === "fr";
  const [open, setOpen] = useState<number | null>(null);

  const items = [
    {
      qFr: "À quelle fréquence les données sont-elles mises à jour ?",
      qEn: "How often is the data updated?",
      aFr: "Nexor scrape toutes les plateformes deux fois par jour — à 6h et 18h UTC. Les données affichées ont toujours moins de 12 heures.",
      aEn: "Nexor scrapes all platforms twice daily — at 6am and 6pm UTC. Displayed data is always less than 12 hours old.",
    },
    {
      qFr: "Y a-t-il un essai gratuit ?",
      qEn: "Is there a free trial?",
      aFr: "Oui — 7 jours gratuits sans carte bancaire. Aucun engagement, aucune surprise.",
      aEn: "Yes — 7 days free without a credit card. No commitment, no surprise.",
    },
    {
      qFr: "Quelle est la politique de remboursement ?",
      qEn: "What is the refund policy?",
      aFr: "Après votre premier paiement, vous avez 72h pour demander un remboursement unique. Passé ce délai, aucun remboursement ne sera accordé.",
      aEn: "After your first payment, you have 72 hours to request a one-time refund. After this period, no refund will be granted.",
    },
    {
      qFr: "Quelles plateformes sont couvertes ?",
      qEn: "Which platforms are covered?",
      aFr: "eBay, Amazon, Etsy, AliExpress, Shopify, Walmart, Cdiscount et Google Trends. De nouvelles plateformes sont ajoutées régulièrement.",
      aEn: "eBay, Amazon, Etsy, AliExpress, Shopify, Walmart, Cdiscount and Google Trends. New platforms are added regularly.",
    },
    {
      qFr: "Comment fonctionne le score d'opportunité ?",
      qEn: "How does the opportunity score work?",
      aFr: "Le score (0-100) combine la croissance de la demande, le niveau de concurrence, la marge estimée et la tendance Google.",
      aEn: "The score (0-100) combines demand growth, competition level, estimated margin and Google trend.",
    },
    {
      qFr: "Y a-t-il un accès API ?",
      qEn: "Is there API access?",
      aFr: "Oui, l'accès API est disponible sur le plan Pro. Vous pouvez interroger tous les endpoints et intégrer Nexor dans vos propres outils.",
      aEn: "Yes, API access is available on the Pro plan. You can query all endpoints and integrate Nexor into your own tools.",
    },
  ];

  return (
    <>
      <style>{`
        .faq-section {
          padding: 120px 40px; max-width: 800px; margin: 0 auto;
        }
        .faq-header {
          text-align: center; margin-bottom: 64px;
        }
        .faq-list {
          display: flex; flex-direction: column;
          gap: 1px; background: var(--border);
          border-radius: 12px; overflow: hidden;
        }
        .faq-item { background: var(--bg); }
        .faq-btn {
          width: 100%; display: flex; align-items: center;
          justify-content: space-between; padding: 22px 28px;
          background: transparent; border: none; cursor: pointer;
          text-align: left; font-family: var(--font-body);
          font-size: 15px; font-weight: 500; color: var(--text);
          transition: background 0.2s;
        }
        .faq-btn:hover { background: var(--bg2); }
        .faq-icon {
          width: 24px; height: 24px; border-radius: 50%; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          font-size: 16px; font-weight: 300; transition: all 0.2s;
        }
        .faq-answer {
          padding: 0 28px 22px; font-size: 14px;
          color: var(--text2); line-height: 1.75;
        }

        @media (max-width: 768px) {
          .faq-section { padding: 80px 20px; }
          .faq-btn { padding: 18px 20px; font-size: 14px; }
          .faq-answer { padding: 0 20px 18px; }
        }
      `}</style>

      <section className="faq-section" id="faq">
        <div className="faq-header">
          <div style={{
            fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--accent)",
            letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 16,
          }}>FAQ</div>
          <h2 style={{
            fontFamily: "var(--font-display)", fontSize: "clamp(32px,4vw,52px)",
            fontWeight: 700, lineHeight: 1.05, letterSpacing: "-0.03em", color: "var(--text)",
          }}>
            {isFr ? "Questions " : "Frequently asked "}
            <span style={{ color: "var(--accent)" }}>
              {isFr ? "fréquentes." : "questions."}
            </span>
          </h2>
        </div>

        <div className="faq-list">
          {items.map((item, n) => (
            <div key={n} className="faq-item">
              <button
                className="faq-btn"
                onClick={() => setOpen(open === n ? null : n)}
              >
                <span>{isFr ? item.qFr : item.qEn}</span>
                <div className="faq-icon" style={{
                  border: `1px solid ${open === n ? "var(--accent)" : "var(--border2)"}`,
                  color: open === n ? "var(--accent)" : "var(--text3)",
                  background: open === n ? "var(--accent-dim)" : "transparent",
                }}>
                  {open === n ? "−" : "+"}
                </div>
              </button>
              {open === n && (
                <div className="faq-answer">
                  {isFr ? item.aFr : item.aEn}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}