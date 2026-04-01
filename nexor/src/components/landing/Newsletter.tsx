"use client";

import { useState } from "react";
import { useLocale } from "next-intl";

export default function Newsletter() {
  const locale = useLocale();
  const isFr = locale === "fr";
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = () => {
    if (!email.includes("@")) return;
    setSent(true);
    setEmail("");
  };

  return (
    <>
      <style>{`
        .newsletter-section {
          padding: 80px 40px 120px;
          max-width: 640px; margin: 0 auto; text-align: center;
        }
        .newsletter-box {
          background: var(--bg2); border: 1px solid var(--border);
          border-radius: 20px; padding: 52px 48px;
          position: relative; overflow: hidden;
        }
        .newsletter-top-bar {
          position: absolute; top: 0; left: 0; right: 0;
          height: 3px; background: var(--accent);
        }
        .newsletter-label {
          font-family: var(--font-mono); font-size: 11px; color: var(--accent);
          letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 20px;
        }
        .newsletter-title {
          font-family: var(--font-display); font-size: 32px; font-weight: 700;
          letter-spacing: -0.03em; color: var(--text); margin-bottom: 12px;
        }
        .newsletter-desc {
          font-size: 15px; color: var(--text2); margin-bottom: 32px; line-height: 1.6;
        }
        .newsletter-form {
          display: flex; gap: 10px;
        }
        .newsletter-input {
          flex: 1; padding: 12px 18px;
          background: var(--bg); border: 1px solid var(--border2);
          border-radius: 8px; font-family: var(--font-body);
          font-size: 14px; color: var(--text); outline: none;
          transition: border-color 0.2s;
        }
        .newsletter-input:focus { border-color: var(--accent); }
        .newsletter-btn {
          padding: 12px 24px; background: var(--accent); color: #fff;
          border: none; border-radius: 8px; font-family: var(--font-body);
          font-size: 14px; font-weight: 600; cursor: pointer;
          white-space: nowrap; transition: all 0.2s;
        }
        .newsletter-btn:hover { background: var(--accent2); }
        .newsletter-note {
          margin-top: 16px; font-family: var(--font-mono);
          font-size: 11px; color: var(--text3);
        }
        .newsletter-success {
          padding: 16px; background: var(--accent-dim);
          border: 1px solid rgba(249,115,22,0.2); border-radius: 10px;
          font-family: var(--font-mono); font-size: 13px; color: var(--accent);
        }

        @media (max-width: 768px) {
          .newsletter-section { padding: 60px 20px 80px; }
          .newsletter-box { padding: 36px 24px; }
          .newsletter-form { flex-direction: column; }
          .newsletter-btn { width: 100%; }
          .newsletter-title { font-size: 24px; }
        }
      `}</style>

      <section className="newsletter-section">
        <div className="newsletter-box">
          <div className="newsletter-top-bar" />
          <div className="newsletter-label">Newsletter</div>
          <h2 className="newsletter-title">
            {isFr ? "Restez en avance sur les tendances." : "Stay ahead of the trends."}
          </h2>
          <p className="newsletter-desc">
            {isFr
              ? "Recevez chaque semaine les 10 produits les plus chauds du moment, directement dans votre boîte mail."
              : "Receive the 10 hottest products of the week directly in your inbox every week."}
          </p>
          {sent ? (
            <div className="newsletter-success">
              ✓ {isFr ? "Vous êtes inscrit !" : "You're subscribed!"}
            </div>
          ) : (
            <>
              <div className="newsletter-form">
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleSubmit()}
                  placeholder={isFr ? "votre@email.com" : "your@email.com"}
                  className="newsletter-input"
                />
                <button onClick={handleSubmit} className="newsletter-btn">
                  {isFr ? "S'abonner" : "Subscribe"}
                </button>
              </div>
              <div className="newsletter-note">
                {isFr ? "Gratuit. Sans spam. Désabonnement en 1 clic." : "Free. No spam. Unsubscribe in 1 click."}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}