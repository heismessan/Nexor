"use client";

import Link from "next/link";
import { useLocale } from "next-intl";
import NexorLogo from "@/components/ui/NexorLogo";

export default function Footer() {
  const locale = useLocale();
  const isFr = locale === "fr";

  const cols = [
    {
      titleFr: "Produit", titleEn: "Product",
      links: [
        { labelFr: "Fonctionnalités", labelEn: "Features",  href: `/${locale}#features`  },
        { labelFr: "Tarifs",          labelEn: "Pricing",   href: `/${locale}#pricing`   },
        { labelFr: "API",             labelEn: "API",       href: `/${locale}/api`       },
        { labelFr: "Changelog",       labelEn: "Changelog", href: `/${locale}/changelog` },
      ],
    },
    {
      titleFr: "Ressources", titleEn: "Resources",
      links: [
        { labelFr: "Documentation", labelEn: "Documentation", href: `/${locale}/docs`   },
        { labelFr: "Blog",          labelEn: "Blog",          href: `/${locale}/blog`   },
        { labelFr: "FAQ",           labelEn: "FAQ",           href: `/${locale}#faq`    },
        { labelFr: "Statut",        labelEn: "Status",        href: `/${locale}/status` },
      ],
    },
    {
      titleFr: "Société", titleEn: "Company",
      links: [
        { labelFr: "À propos",  labelEn: "About",   href: `/${locale}/about`   },
        { labelFr: "Contact",   labelEn: "Contact", href: `/${locale}/contact` },
        { labelFr: "Twitter",   labelEn: "Twitter", href: "https://twitter.com"},
      ],
    },
  ];

  return (
    <>
      <style>{`
        .footer {
          background: var(--bg2); border-top: 1px solid var(--border);
          padding: 60px 40px 32px;
        }
        .footer-inner { max-width: 1200px; margin: 0 auto; }
        .footer-grid {
          display: grid; grid-template-columns: 2fr 1fr 1fr 1fr;
          gap: 60px; margin-bottom: 60px;
        }
        .footer-brand-logo {
          display: flex; align-items: center; gap: 10px;
          text-decoration: none; color: var(--text); margin-bottom: 16px;
        }
        .footer-brand-name {
          font-family: var(--font-display); font-size: 18px;
          font-weight: 700; letter-spacing: -0.02em;
        }
        .footer-brand-desc {
          font-size: 14px; color: var(--text3); line-height: 1.7; max-width: 280px;
        }
        .footer-col-title {
          font-family: var(--font-mono); font-size: 10px; color: var(--text3);
          letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 16px;
        }
        .footer-col-links {
          list-style: none; display: flex; flex-direction: column; gap: 10px;
        }
        .footer-col-links a {
          font-size: 14px; color: var(--text3); text-decoration: none;
          transition: color 0.2s;
        }
        .footer-col-links a:hover { color: var(--accent); }
        .footer-bottom {
          display: flex; align-items: center; justify-content: space-between;
          padding-top: 32px; border-top: 1px solid var(--border);
        }
        .footer-copy {
          font-family: var(--font-mono); font-size: 12px; color: var(--text3);
        }
        .footer-copy span { color: var(--accent); }
        .footer-legal { display: flex; gap: 24px; }
        .footer-legal a {
          font-family: var(--font-mono); font-size: 12px;
          color: var(--text3); text-decoration: none; transition: color 0.2s;
        }
        .footer-legal a:hover { color: var(--text2); }

        @media (max-width: 1024px) {
          .footer-grid { grid-template-columns: 1fr 1fr; gap: 40px; }
        }
        @media (max-width: 768px) {
          .footer { padding: 48px 20px 28px; }
          .footer-grid { grid-template-columns: 1fr; gap: 32px; }
          .footer-bottom { flex-direction: column; gap: 16px; text-align: center; }
          .footer-legal { flex-wrap: wrap; justify-content: center; gap: 16px; }
        }
      `}</style>

      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-grid">
            <div>
              <Link href={`/${locale}`} className="footer-brand-logo">
                <NexorLogo size={20} />
                <span className="footer-brand-name">Nexor</span>
              </Link>
              <p className="footer-brand-desc">
                {isFr
                  ? "Intelligence e-commerce. Trouvez les produits qui font vendre — avant tout le monde."
                  : "E-commerce intelligence. Find the products that sell — before everyone else."}
              </p>
            </div>
            {cols.map((col) => (
              <div key={col.titleFr}>
                <h4 className="footer-col-title">
                  {isFr ? col.titleFr : col.titleEn}
                </h4>
                <ul className="footer-col-links">
                  {col.links.map((link) => (
                    <li key={link.labelFr}>
                      <Link href={link.href}>
                        {isFr ? link.labelFr : link.labelEn}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="footer-bottom">
            <div className="footer-copy">
              © 2026 <span>Nexor</span>.{" "}
              {isFr ? "Tous droits réservés." : "All rights reserved."}
            </div>
            <div className="footer-legal">
              {[
                { labelFr: "Confidentialité", labelEn: "Privacy", href: `/${locale}/privacy` },
                { labelFr: "Conditions",      labelEn: "Terms",   href: `/${locale}/terms`   },
                { labelFr: "Cookies",         labelEn: "Cookies", href: `/${locale}/cookies` },
              ].map((l) => (
                <Link key={l.labelFr} href={l.href}>
                  {isFr ? l.labelFr : l.labelEn}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}