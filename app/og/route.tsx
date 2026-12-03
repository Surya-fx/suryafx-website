import { ImageResponse } from "next/og";
import { getSiteContent } from "@/lib/content";

/** Auto-generated 1200×630 share image (used when no share image is set in the CMS). */
export async function GET() {
  const { settings, hero } = await getSiteContent();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          background: "#0c0c0e",
          color: "#f5f3ee",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, letterSpacing: 2, color: "rgba(245,243,238,0.6)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 12, height: 12, borderRadius: 999, background: "#ff3b30" }} />
            REC
          </div>
          <div style={{ display: "flex" }}>00:00:00:00</div>
        </div>
        <div style={{ display: "flex", fontSize: 104, fontWeight: 700, letterSpacing: -2, lineHeight: 0.95, textTransform: "uppercase", maxWidth: 1000 }}>
          {hero.headline}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 30 }}>
          <div style={{ display: "flex", fontWeight: 700, textTransform: "uppercase" }}>{settings.studioName}</div>
          <div style={{ display: "flex", gap: 8 }}>
            {["#f0a23b", "#e8638c", "#3fa7e0", "#2bb89a", "#8b7cf6"].map((c) => (
              <div key={c} style={{ width: 44, height: 14, borderRadius: 3, background: c }} />
            ))}
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
