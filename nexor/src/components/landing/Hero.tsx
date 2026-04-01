import { getLocale } from "next-intl/server";
import Link from "next/link";

export default async function Hero() {
  const locale = await getLocale();
  const isFr = locale === "fr";

  return (
    <>
      <style>{`
        .hero {
          position: relative; min-height: 100vh;
          display: flex; flex-direction: column;
          align-items: center; justify-content: center;
          padding: 120px 40px 80px; text-align: center;
          background: var(--bg); overflow: hidden;
        }
        .hero-grid {
          position: absolute; inset: 0; pointer-events: none;
          background-image:
            linear-gradient(var(--border) 1px, transparent 1px),
            linear-gradient(90deg, var(--border) 1px, transparent 1px);
          background-size: 60px 60px;
          mask-image: radial-gradient(ellipse 80% 60% at 50% 0%, black 30%, transparent 100%);
        }
        .hero-badge {
          display: inline-flex; align-items: center; gap: 8px;
          font-family: var(--font-mono); font-size: 11px; font-weight: 500;
          color: var(--accent); border: 1px solid var(--accent-dim);
          background: var(--accent-dim); padding: 6px 14px;
          border-radius: 100px; margin-bottom: 32px;
          letter-spacing: 0.08em; text-transform: uppercase;
          animation: fadeUp 0.6s ease both;
        }
        .hero-dot {
          width: 6px; height: 6px; background: var(--accent);
          border-radius: 50%; display: inline-block;
          animation: pulse 2s ease-in-out infinite;
        }
        .hero-title {
          font-family: var(--font-display); font-weight: 800;
          line-height: 0.95; letter-spacing: -0.04em; color: var(--text);
          margin-bottom: 28px; font-size: clamp(48px, 7vw, 96px);
          animation: fadeUp 0.6s 0.1s ease both;
        }
        .hero-title-accent {
          color: var(--accent); display: block;
        }
        .hero-desc {
          max-width: 560px; font-size: 18px; color: var(--text2);
          line-height: 1.7; margin-bottom: 48px;
          animation: fadeUp 0.6s 0.2s ease both;
        }
        .hero-actions {
          display: flex; align-items: center; gap: 16px;
          margin-bottom: 72px; animation: fadeUp 0.6s 0.3s ease both;
        }
        .hero-btn-primary {
          font-family: var(--font-body); font-size: 16px; font-weight: 600;
          color: #fff; text-decoration: none; padding: 14px 32px;
          border-radius: var(--radius-md); background: var(--accent);
          box-shadow: 0 4px 24px var(--accent-glow); transition: all 0.25s;
        }
        .hero-btn-secondary {
          font-family: var(--font-body); font-size: 16px; font-weight: 500;
          color: var(--text2); text-decoration: none; padding: 14px 32px;
          border-radius: var(--radius-md); border: 1px solid var(--border2);
          transition: all 0.25s;
        }
        .hero-stats {
          display: flex; align-items: center; gap: 48px;
          animation: fadeUp 0.6s 0.4s ease both;
        }
        .hero-stat { text-align: center; }
        .hero-stat-num {
          font-family: var(--font-display); font-size: 28px; font-weight: 700;
          color: var(--text); letter-spacing: -0.02em; line-height: 1; margin-bottom: 4px;
        }
        .hero-stat-num span { color: var(--accent); }
        .hero-stat-label {
          font-size: 12px; color: var(--text3); letter-spacing: 0.04em;
          text-transform: uppercase; font-family: var(--font-mono);
        }
        .hero-divider { width: 1px; height: 40px; background: var(--border2); }

        @media (max-width: 768px) {
          .hero { padding: 100px 20px 60px; }
          .hero-desc { font-size: 16px; }
          .hero-actions {
            flex-direction: column; width: 100%;
          }
          .hero-btn-primary, .hero-btn-secondary {
            width: 100%; text-align: center;
          }
          .hero-stats { gap: 16px; flex-wrap: wrap; justify-content: center; }
          .hero-divider { display: none; }
        }
        @media (max-width: 480px) {
          .hero-title { font-size: 36px; }
        }
      `}</style>

      <section className="hero">
        <div className="hero-grid" />

        <div className="hero-badge">
          <span className="hero-dot" />
          {isFr ? "✦ Intelligence e-commerce" : "✦ E-commerce intelligence"}
        </div>

        <h1 className="hero-title">
          {isFr ? "Trouvez les produits" : "Find the products"}
          <span className="hero-title-accent">
            {isFr ? "qui font vendre." : "that sell."}
          </span>
        </h1>

        <p className="hero-desc">
          {isFr
            ? "Analysez les tendances mondiales, comparez les prix entre plateformes et identifiez les meilleures opportunités — en temps réel."
            : "Analyze global trends, compare prices across platforms and identify the best opportunities — in real time."}
        </p>

        <div className="hero-actions">
          <Link href={`/${locale}/auth`} className="hero-btn-primary">
            {isFr ? "Essai gratuit — 7 jours" : "Free trial — 7 days"}
          </Link>
          <Link href={`/${locale}#features`} className="hero-btn-secondary">
            {isFr ? "Voir les fonctionnalités" : "See features"}
          </Link>
        </div>

        <div className="hero-stats">
          {[
            { num: "12", sup: "M+",  labelFr: "Produits indexés",  labelEn: "Indexed products" },
            { num: "8",  sup: "",    labelFr: "Plateformes",        labelEn: "Platforms"        },
            { num: "2",  sup: "x/j", labelFr: "Mise à jour",       labelEn: "Daily refresh"    },
            { num: "190",sup: "+",   labelFr: "Pays couverts",      labelEn: "Countries"        },
          ].map((s, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 48 }}>
              {i > 0 && <div className="hero-divider" />}
              <div className="hero-stat">
                <div className="hero-stat-num">
                  {s.num}<span>{s.sup}</span>
                </div>
                <div className="hero-stat-label">
                  {isFr ? s.labelFr : s.labelEn}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}