"use client";

import { useLocale } from "next-intl";

export default function Features() {
  const locale = useLocale();
  const isFr = locale === "fr";

  const cards = [
    {
      icon: "📈",
      tag:   isFr ? "Tendances"      : "Trends",
      title: isFr ? "Google Trends par pays"           : "Google Trends by country",
      desc:  isFr ? "Visualisez les recherches en temps réel par région pour anticiper les tendances avant vos concurrents." : "Visualize real-time searches by region to anticipate trends before your competitors.",
    },
    {
      icon: "⚖️",
      tag:   isFr ? "Comparaison"    : "Comparison",
      title: isFr ? "Comparaison multi-plateformes"    : "Cross-platform comparison",
      desc:  isFr ? "Comparez le même produit sur différentes plateformes. Prix, vendeurs, volume — tout en un tableau." : "Compare the same product across platforms. Price, sellers, volume — all in one table.",
    },
    {
      icon: "🎛️",
      tag:   isFr ? "Filtres"        : "Filters",
      title: isFr ? "Filtres avancés"                  : "Advanced filters",
      desc:  isFr ? "Filtrez par plateforme, score, volume de ventes, catégorie, pays et marge estimée." : "Filter by platform, score, sales volume, category, country and estimated margin.",
    },
    {
      icon: "📤",
      tag:   isFr ? "Export"         : "Export",
      title: isFr ? "Export CSV instantané"            : "Instant CSV export",
      desc:  isFr ? "Exportez n'importe quelle liste filtrée en CSV en un clic pour vos outils existants." : "Export any filtered list to CSV in one click for your existing tools.",
    },
    {
      icon: "🔄",
      tag:   isFr ? "Automatisation" : "Automation",
      title: isFr ? "Données fraîches 2x/jour"         : "Fresh data 2x/day",
      desc:  isFr ? "Notre infrastructure scrape automatiquement toutes les plateformes deux fois par jour." : "Our infrastructure automatically scrapes all platforms twice daily.",
    },
    {
      icon: "🚀",
      tag:   isFr ? "Exclusif Pro"   : "Pro exclusive",
      title: "One-click Import",
      desc:  isFr ? "Importez un produit directement dans Shopify, Etsy ou eBay — titre, images et prix en un clic." : "Import a product directly into Shopify, Etsy or eBay — title, images and price in one click.",
      isNew: true,
    },
  ];

  return (
    <>
      <style>{`
        .features-section {
          padding: 120px 40px; max-width: 1200px; margin: 0 auto;
        }
        .features-header { margin-bottom: 72px; }
        .section-label {
          font-family: var(--font-mono); font-size: 11px; color: var(--accent);
          letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 16px;
          display: flex; align-items: center; gap: 10px;
        }
        .section-label-line {
          width: 24px; height: 1px; background: var(--accent); display: inline-block;
        }
        .section-title {
          font-family: var(--font-display); font-weight: 700;
          font-size: clamp(32px, 4vw, 52px); line-height: 1.05;
          letter-spacing: -0.03em; color: var(--text); margin-bottom: 16px;
        }
        .section-title-accent { color: var(--accent); }
        .features-featured {
          background: var(--bg2); border: 1px solid var(--border);
          border-radius: 16px; padding: 40px 36px;
          border-bottom: none; border-bottom-left-radius: 0; border-bottom-right-radius: 0;
        }
        .features-grid {
          display: grid; grid-template-columns: repeat(3, 1fr);
          gap: 1px; background: var(--border);
          border: 1px solid var(--border);
          border-radius: 16px; border-top-left-radius: 0; border-top-right-radius: 0;
          overflow: hidden;
        }
        .feature-card {
          background: var(--bg); padding: 36px 32px;
          position: relative; overflow: hidden; transition: background 0.2s;
        }
        .feature-card:hover { background: var(--bg2); }
        .feature-icon {
          width: 44px; height: 44px; background: var(--accent-dim);
          border: 1px solid rgba(249,115,22,0.15); border-radius: 10px;
          display: flex; align-items: center; justify-content: center;
          margin-bottom: 24px; font-size: 20px;
        }
        .feature-tag {
          font-family: var(--font-mono); font-size: 10px; color: var(--accent);
          letter-spacing: 0.08em; text-transform: uppercase;
          margin-bottom: 10px; opacity: 0.8;
        }
        .feature-title {
          font-family: var(--font-display); font-size: 17px; font-weight: 600;
          color: var(--text); margin-bottom: 12px; letter-spacing: -0.02em;
        }
        .feature-desc { font-size: 14px; color: var(--text2); line-height: 1.7; }
        .feature-new {
          position: absolute; top: 0; right: 0;
          font-family: var(--font-mono); font-size: 10px;
          color: #fff; background: var(--accent);
          padding: 4px 12px; border-radius: 0 0 0 8px; letter-spacing: 0.06em;
        }
        .mini-table {
          background: var(--bg); border: 1px solid var(--border);
          border-radius: 10px; padding: 20px;
          font-family: var(--font-mono); font-size: 12px; max-width: 600px;
        }
        .mini-table-row {
          display: flex; justify-content: space-between; align-items: center;
          padding: 8px 0; border-bottom: 1px solid var(--border);
        }
        .mini-table-row:last-child { border-bottom: none; }
        .mini-table-score {
          font-size: 10px; padding: 2px 8px; border-radius: 4px;
          background: var(--accent-dim); color: var(--accent);
          border: 1px solid rgba(249,115,22,0.2);
        }

        @media (max-width: 1024px) {
          .features-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 768px) {
          .features-section { padding: 80px 20px; }
          .features-grid { grid-template-columns: 1fr !important; }
          .features-featured { padding: 28px 20px; }
          .feature-card { padding: 28px 20px; }
        }
      `}</style>

      <section className="features-section" id="features">
        <div className="features-header">
          <div className="section-label">
            <span className="section-label-line" />
            {isFr ? "Fonctionnalités" : "Features"}
          </div>
          <h2 className="section-title">
            {isFr ? "Tout ce dont vous avez besoin" : "Everything you need"}<br />
            <span className="section-title-accent">
              {isFr ? "pour dominer votre niche." : "to dominate your niche."}
            </span>
          </h2>
          <p style={{ fontSize: 17, color: "var(--text2)", lineHeight: 1.7, maxWidth: 520 }}>
            {isFr
              ? "Des outils d'analyse puissants conçus pour les vendeurs sérieux."
              : "Powerful analytics tools designed for serious sellers."}
          </p>
        </div>

        {/* Featured */}
        <div className="features-featured">
          <div className="feature-tag">{isFr ? "Exclusif Pro" : "Pro exclusive"}</div>
          <div className="feature-title" style={{ fontSize: 20, marginBottom: 12 }}>
            {isFr ? "Top Opportunités" : "Top Opportunities"}
          </div>
          <p style={{ fontSize: 15, color: "var(--text2)", lineHeight: 1.7, marginBottom: 28, maxWidth: 600 }}>
            {isFr
              ? "Notre algorithme analyse la demande, la concurrence et les marges pour vous présenter les produits avec le meilleur potentiel de profit."
              : "Our algorithm analyzes demand, competition and margins to surface products with the highest profit potential."}
          </p>
          <div className="mini-table">
            {[
              { name: "Wireless Ear Buds Pro", score: "94", pct: "+312%" },
              { name: "Posture Corrector Belt", score: "87", pct: "+189%" },
              { name: "LED Face Mask",          score: "81", pct: "+144%" },
              { name: "Portable Projector",     score: "76", pct: "+98%"  },
            ].map((row, i) => (
              <div key={i} className="mini-table-row">
                <span style={{ color: "var(--text2)" }}>{row.name}</span>
                <span className="mini-table-score">Score {row.score}</span>
                <span style={{ color: "#16a34a", fontWeight: 500 }}>{row.pct}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Grid */}
        <div className="features-grid">
          {cards.map(({ icon, tag, title, desc, isNew }) => (
            <div key={title} className="feature-card">
              {isNew && (
                <div className="feature-new">
                  {isFr ? "NOUVEAU" : "NEW"}
                </div>
              )}
              <div className="feature-icon">{icon}</div>
              <div className="feature-tag">{tag}</div>
              <div className="feature-title">{title}</div>
              <div className="feature-desc">{desc}</div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}