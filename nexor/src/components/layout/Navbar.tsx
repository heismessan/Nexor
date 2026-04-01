"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { useLocale } from "next-intl";
import NexorLogo from "@/components/ui/NexorLogo";

export default function Navbar() {
  const locale = useLocale();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const switchLocale = () => {
    const next = locale === "fr" ? "en" : "fr";
    const segments = pathname.split("/");
    segments[1] = next;
    const newPath = segments.join("/");
    // Forcer via assign qui est moins intercepté par Next.js
    window.location.assign(newPath);
  };
  const links = [
    { href: "#features", labelFr: "Fonctionnalités", labelEn: "Features" },
    { href: "#pricing",  labelFr: "Tarifs",          labelEn: "Pricing"  },
    { href: "#faq",      labelFr: "FAQ",             labelEn: "FAQ"      },
  ];

  return (
    <>
      <style>{`
        .nav-wrapper {
          position: fixed; top: 0; left: 0; right: 0; z-index: 100;
          padding: 0 40px; height: 64px;
          display: flex; align-items: center; justify-content: space-between;
          background: rgba(255,255,255,0.92); backdrop-filter: blur(20px);
          border-bottom: 1px solid var(--border);
        }
        .nav-logo {
          display: flex; align-items: center; gap: 10px;
          text-decoration: none; color: var(--text);
        }
        .nav-logo-text {
          font-family: var(--font-display); font-size: 20px;
          font-weight: 700; letter-spacing: -0.02em;
        }
        .nav-links {
          display: flex; align-items: center; gap: 32px; list-style: none;
        }
        .nav-links a {
          color: var(--text2); text-decoration: none;
          font-size: 14px; font-weight: 500; transition: color 0.2s;
        }
        .nav-links a:hover { color: var(--accent); }
        .nav-right { display: flex; align-items: center; gap: 12px; }
        .nav-lang {
          font-family: var(--font-mono); font-size: 12px;
          cursor: pointer; border: 1px solid var(--border2);
          padding: 5px 12px; border-radius: 6px; background: transparent;
          display: flex; align-items: center; gap: 6px;
          transition: all 0.2s; color: var(--text3);
        }
        .nav-lang:hover { border-color: var(--accent); }
        .nav-lang-fr { color: ${locale === "fr" ? "var(--accent)" : "var(--text3)"}; font-weight: ${locale === "fr" ? "600" : "400"}; }
        .nav-lang-en { color: ${locale === "en" ? "var(--accent)" : "var(--text3)"}; font-weight: ${locale === "en" ? "600" : "400"}; }
        .nav-login {
          font-family: var(--font-body); font-size: 14px; font-weight: 500;
          color: var(--text2); text-decoration: none; padding: 8px 16px;
          border-radius: var(--radius-md); border: 1px solid var(--border2);
          transition: all 0.2s;
        }
        .nav-login:hover { color: var(--text); border-color: rgba(249,115,22,0.3); }
        .nav-signup {
          font-family: var(--font-body); font-size: 14px; font-weight: 600;
          color: #fff; text-decoration: none; padding: 9px 20px;
          border-radius: var(--radius-md); background: var(--accent);
          transition: all 0.2s;
        }
        .nav-signup:hover { background: var(--accent2); }
        .nav-burger {
          display: none; flex-direction: column; gap: 5px;
          background: none; border: none; cursor: pointer; padding: 4px;
        }
        .nav-burger span {
          display: block; width: 22px; height: 2px;
          background: var(--text); border-radius: 2px;
        }
        .nav-mobile {
          display: none; position: fixed; top: 64px; left: 0; right: 0;
          background: rgba(255,255,255,0.98); backdrop-filter: blur(20px);
          border-bottom: 1px solid var(--border);
          flex-direction: column; padding: 20px; gap: 12px; z-index: 99;
        }
        .nav-mobile.open { display: flex; }
        .nav-mobile a {
          font-family: var(--font-body); font-size: 15px; font-weight: 500;
          color: var(--text); text-decoration: none; padding: 10px 0;
          border-bottom: 1px solid var(--border);
        }
        .nav-mobile-cta { display: flex; gap: 10px; margin-top: 8px; }
        .nav-mobile-cta a {
          flex: 1; text-align: center; padding: 12px !important;
          border-radius: var(--radius-md) !important; border: none !important;
        }
        .m-login { background: var(--bg2) !important; color: var(--text2) !important; border: 1px solid var(--border2) !important; }
        .m-signup { background: var(--accent) !important; color: #fff !important; }
        @media (max-width: 768px) {
          .nav-wrapper { padding: 0 20px; }
          .nav-links { display: none; }
          .nav-login { display: none; }
          .nav-burger { display: flex; }
        }
      `}</style>

      <nav className="nav-wrapper">
        <Link href={`/${locale}`} className="nav-logo">
          <NexorLogo size={22} />
          <span className="nav-logo-text">Nexor</span>
        </Link>

        <ul className="nav-links">
          {links.map(({ href, labelFr, labelEn }) => (
            <li key={href}>
              <Link href={`/${locale}${href}`}>
                {locale === "fr" ? labelFr : labelEn}
              </Link>
            </li>
          ))}
        </ul>

        <div className="nav-right"> 
          <button className="nav-lang" onClick={switchLocale}>
            <span className="nav-lang-fr">FR</span>
            <span style={{ opacity: 0.3, color: "var(--text3)" }}>/</span>
            <span className="nav-lang-en">EN</span>
          </button>
          <Link href={`/${locale}/auth`} className="nav-login">
            {locale === "fr" ? "Connexion" : "Login"}
          </Link>
          <Link href={`/${locale}/auth`} className="nav-signup">
            {locale === "fr" ? "Démarrer" : "Get started"}
          </Link>
          <button className="nav-burger" onClick={() => setMenuOpen(!menuOpen)}>
            <span /><span /><span />
          </button>
        </div>
      </nav>

      <div className={`nav-mobile ${menuOpen ? "open" : ""}`}>
        {links.map(({ href, labelFr, labelEn }) => (
          <Link key={href} href={`/${locale}${href}`} onClick={() => setMenuOpen(false)}>
            {locale === "fr" ? labelFr : labelEn}
          </Link>
        ))}
        <div className="nav-mobile-cta">
          <Link href={`/${locale}/auth`} className="m-login">
            {locale === "fr" ? "Connexion" : "Login"}
          </Link>
          <Link href={`/${locale}/auth`} className="m-signup">
            {locale === "fr" ? "Démarrer" : "Get started"}
          </Link>
        </div>
      </div>
    </>
  );
}