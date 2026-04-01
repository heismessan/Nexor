import { getLocale } from "next-intl/server";

const PLATFORMS = ["eBay", "Amazon", "Etsy", "AliExpress", "Shopify", "Walmart", "Google Trends"];

export default async function Platforms() {
  const locale = await getLocale();

  return (
    <div style={{
      padding: "80px 40px",
      maxWidth: 1200,
      margin: "0 auto",
      textAlign: "center",
    }}>
      <p style={{
        fontFamily: "var(--font-mono)", fontSize: 11,
        color: "var(--text3)", letterSpacing: "0.08em",
        textTransform: "uppercase", marginBottom: 32,
      }}>
        {locale === "fr" ? "Données agrégées depuis" : "Data aggregated from"}
      </p>
      <div style={{
        display: "flex", alignItems: "center",
        justifyContent: "center", gap: 48, flexWrap: "wrap",
      }}>
        {PLATFORMS.map((p) => (
          <span key={p} style={{
            fontFamily: "var(--font-display)", fontSize: 16,
            fontWeight: 700, color: "var(--text3)",
            letterSpacing: "-0.02em", display: "flex",
            alignItems: "center", gap: 6,
          }}>
            <span style={{
              width: 6, height: 6, borderRadius: "50%",
              background: "var(--accent)", opacity: 0.4,
              display: "inline-block",
            }} />
            {p}
          </span>
        ))}
      </div>
    </div>
  );
}