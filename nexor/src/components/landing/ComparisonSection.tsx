"use client";

import { useLocale } from "next-intl";

export default function ComparisonSection() {
  const locale = useLocale();
  const isFr = locale === "fr";

  const rows = [
    { platform: "eBay",    price: "$28.99", diff: isFr ? "— réf." : "— ref.", pos: true  },
    { platform: "Amazon",  price: "$34.50", diff: "+$5.51",  pos: false },
    { platform: "Walmart", price: "$31.00", diff: "+$2.01",  pos: false },
    { platform: "Etsy",    price: "$42.00", diff: "+$13.01", pos: false },
  ];

  return (
    <>
      <style>{`
        .comparison-section {
          padding: 120px 40px; background: var(--bg2);
          border-top: 1px solid var(--border); border-bottom: 1px solid var(--border);
        }
        .comparison-inner {
          max-width: 1200px; margin: 0 auto;
          display: grid; grid-template-columns: 1fr 1fr;
          gap: 80px; align-items: center;
        }
        .comparison-table {
          background: var(--bg); border: 1px solid var(--border);
          border-radius: 14px; overflow: hidden;
        }
        .comparison-table-header {
          display: grid; grid-template-columns: 2fr 1fr 1fr 1fr;
          padding: 14px 20px; background: var(--bg2);
          border-bottom: 1px solid var(--border);
          font-family: var(--font-mono); font-size: 10px;
          color: var(--text3); letter-spacing: 0.06em; text-transform: uppercase;
        }
        .comparison-row {
          display: grid; grid-template-columns: 2fr 1fr 1fr 1fr;
          padding: 14px 20px; font-size: 13px;
          border-bottom: 1px solid var(--border);
          transition: background 0.2s;
        }
        .comparison-row:last-child { border-bottom: none; }
        .comparison-row:hover { background: var(--bg2); }

        @media (max-width: 1024px) {
          .comparison-inner {
            grid-template-columns: 1fr !important;
            gap: 40px !important;
          }
        }
        @media (max-width: 768px) {
          .comparison-section { padding: 80px 20px; }
          .comparison-table-header,
          .comparison-row { grid-template-columns: 2fr 1fr 1fr; }
          .comparison-table-header span:last-child,
          .comparison-row span:last-child { display: none; }
        }
      `}</style>

      <section className="comparison-section">
        <div className="comparison-inner">
          <div>
            <div className="section-label" style={{
              fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--accent)",
              letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 16,
              display: "flex", alignItems: "center", gap: 10,
            }}>
              <span style={{ width: 24, height: 1, background: "var(--accent)", display: "inline-block" }} />
              {isFr ? "Comparaison" : "Comparison"}
            </div>
            <h2 style={{
              fontFamily: "var(--font-display)", fontSize: "clamp(32px,4vw,52px)",
              fontWeight: 700, lineHeight: 1.05, letterSpacing: "-0.03em",
              color: "var(--text)", marginBottom: 16,
            }}>
              {isFr ? "Le même produit," : "Same product,"}<br />
              <span style={{ color: "var(--accent)" }}>
                {isFr ? "le meilleur prix." : "best price."}
              </span>
            </h2>
            <p style={{ fontSize: 17, color: "var(--text2)", lineHeight: 1.7 }}>
              {isFr
                ? "Nexor identifie automatiquement les variantes d'un même produit sur différentes plateformes et les compare côte à côte."
                : "Nexor automatically identifies variants of the same product across platforms and compares them side by side."}
            </p>
          </div>

          <div className="comparison-table">
            <div className="comparison-table-header">
              <span>{isFr ? "Produit" : "Product"}</span>
              <span>{isFr ? "Plateforme" : "Platform"}</span>
              <span>{isFr ? "Prix" : "Price"}</span>
              <span>{isFr ? "Écart" : "Diff."}</span>
            </div>
            {rows.map((r, i) => (
              <div key={i} className="comparison-row">
                <span style={{ color: "var(--text)", fontWeight: 500 }}>Stanley Quencher 40oz</span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text3)" }}>{r.platform}</span>
                <span style={{ color: "var(--accent)", fontWeight: 600, fontFamily: "var(--font-mono)", fontSize: 12 }}>{r.price}</span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: r.pos ? "#16a34a" : "#dc2626" }}>{r.diff}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}