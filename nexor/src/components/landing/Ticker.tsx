"use client";

export default function Ticker() {
  const items = [
    { name: "AirPods Pro",       change: "+34%",  up: true,  platform: "eBay"   },
    { name: "Gel Nail Kit",      change: "+89%",  up: true,  platform: "Amazon" },
    { name: "Resistance Bands",  change: "-12%",  up: false, platform: "Etsy"   },
    { name: "LED Strip Lights",  change: "+210%", up: true,  platform: "Amazon" },
    { name: "Stanley Cup",       change: "+156%", up: true,  platform: "eBay"   },
    { name: "Portable Blender",  change: "+67%",  up: true,  platform: "Amazon" },
    { name: "Beard Trimmer",     change: "-8%",   up: false, platform: "eBay"   },
    { name: "Smart Watch",       change: "+44%",  up: true,  platform: "Amazon" },
  ];

  const doubled = [...items, ...items];

  return (
    <div style={{
      width: "100%", background: "var(--bg2)",
      borderTop: "1px solid var(--border)",
      borderBottom: "1px solid var(--border)",
      padding: "14px 0", overflow: "hidden",
    }}>
      <div style={{
        display: "flex", gap: 48,
        animation: "ticker 30s linear infinite",
        width: "max-content",
      }}>
        {doubled.map((item, i) => (
          <div key={i} style={{
            display: "flex", alignItems: "center", gap: 10,
            whiteSpace: "nowrap", fontFamily: "var(--font-mono)",
            fontSize: 12, color: "var(--text3)", letterSpacing: "0.04em",
          }}>
            <span style={{
              width: 4, height: 4, background: "var(--accent)",
              borderRadius: "50%", display: "inline-block", opacity: 0.5,
            }} />
            <span style={{ color: "var(--text2)" }}>{item.name}</span>
            <span style={{ color: item.up ? "#16a34a" : "#dc2626" }}>
              {item.up ? "↑" : "↓"} {item.change}
            </span>
            <span>{item.platform}</span>
          </div>
        ))}
      </div>
    </div>
  );
}