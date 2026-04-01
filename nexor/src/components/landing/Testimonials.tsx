"use client";

import { useLocale } from "next-intl";

export default function Testimonials() {
  const locale = useLocale();
  const isFr = locale === "fr";

  const items = [
    {
      stars: 5,
      initials: "TK",
      textFr: "Nexor m'a permis de trouver 3 produits gagnants en moins d'une semaine. La comparaison multi-plateformes est un game changer.",
      textEn: "Nexor helped me find 3 winning products in less than a week. The cross-platform comparison is a game changer.",
      name: "Thomas K.",
      roleFr: "Vendeur eBay — Paris",
      roleEn: "eBay Seller — Paris",
    },
    {
      stars: 5,
      initials: "SB",
      textFr: "Les données Google Trends par pays ont complètement changé ma stratégie. Je sais maintenant exactement où et quoi vendre.",
      textEn: "Google Trends data by country completely changed my strategy. I now know exactly where and what to sell.",
      name: "Sophie B.",
      roleFr: "Dropshipper — Lyon",
      roleEn: "Dropshipper — Lyon",
    },
    {
      stars: 4,
      initials: "MR",
      textFr: "L'export CSV m'économise des heures chaque semaine. L'interface est rapide et les données sont vraiment fiables.",
      textEn: "The CSV export saves me hours every week. The interface is fast and the data is truly reliable.",
      name: "Marc R.",
      roleFr: "Amazon FBA — Bordeaux",
      roleEn: "Amazon FBA — Bordeaux",
    },
  ];

  return (
    <section style={{
      padding: "120px 40px", background: "var(--bg2)",
      borderTop: "1px solid var(--border)",
    }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ marginBottom: 64 }}>
          <div style={{
            fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--accent)",
            letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 16,
            display: "flex", alignItems: "center", gap: 10,
          }}>
            <span style={{ width: 24, height: 1, background: "var(--accent)", display: "inline-block" }} />
            {isFr ? "Témoignages" : "Testimonials"}
          </div>
          <h2 style={{
            fontFamily: "var(--font-display)", fontSize: "clamp(32px,4vw,52px)",
            fontWeight: 700, lineHeight: 1.05, letterSpacing: "-0.03em", color: "var(--text)",
          }}>
            {isFr ? "Ce que disent nos" : "What our"}{" "}
            <span style={{ color: "var(--accent)" }}>
              {isFr ? "utilisateurs." : "users say."}
            </span>
          </h2>
        </div>

        {/* Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 24 }}>
          {items.map((item) => (
            <div key={item.name} style={{
              background: "var(--bg)", border: "1px solid var(--border)",
              borderRadius: 14, padding: "32px 28px",
            }}>
              {/* Stars */}
              <div style={{ display: "flex", gap: 3, marginBottom: 16, fontSize: 14 }}>
                {"★".repeat(item.stars)}
                <span style={{ color: "var(--border2)" }}>{"★".repeat(5 - item.stars)}</span>
              </div>
              {/* Text */}
              <p style={{
                fontSize: 15, color: "var(--text2)", lineHeight: 1.7,
                marginBottom: 24, fontStyle: "italic",
              }}>
                "{isFr ? item.textFr : item.textEn}"
              </p>
              {/* Author */}
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{
                  width: 36, height: 36, borderRadius: "50%",
                  background: "var(--accent-dim)", border: "1px solid rgba(249,115,22,0.2)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontFamily: "var(--font-display)", fontSize: 13,
                  fontWeight: 700, color: "var(--accent)",
                }}>
                  {item.initials}
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: "var(--text)", marginBottom: 2 }}>
                    {item.name}
                  </div>
                  <div style={{ fontSize: 12, color: "var(--text3)", fontFamily: "var(--font-mono)" }}>
                    {isFr ? item.roleFr : item.roleEn}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}