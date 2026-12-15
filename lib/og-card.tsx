import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/site-config";

// Shared design for generated Open Graph cards (record and event pages).
// The card is what a WhatsApp or Facebook share shows, so it carries the
// church name, the page's own title and one accent band rather than a
// screenshot-like layout. Colours mirror app/globals.css.

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

const INK = "#1c2b3a";
const ACCENT = "#d22f35";
const GOLD = "#f2a646";

/**
 * Render one 1200x630 card. `title` is clamped to a readable length so a long
 * sermon title still fits; `footer` is a short line (date, type, reference).
 */
export function renderOgCard({
  eyebrow,
  title,
  footer,
}: {
  eyebrow: string;
  title: string;
  footer?: string;
}): ImageResponse {
  const clean = title.trim().replace(/\s+/g, " ");
  const shown = clean.length > 140 ? `${clean.slice(0, 139)}…` : clean;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: INK,
          color: "#ffffff",
          padding: "64px 72px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              fontSize: 28,
              letterSpacing: 2,
              textTransform: "uppercase",
              color: GOLD,
            }}
          >
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: 9999,
                background: ACCENT,
                display: "flex",
              }}
            />
            {siteConfig.shortName}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 28,
              fontSize: 32,
              color: "rgba(255,255,255,0.65)",
            }}
          >
            {eyebrow}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            fontSize: shown.length > 90 ? 56 : 68,
            fontWeight: 700,
            lineHeight: 1.15,
            maxWidth: 1000,
          }}
        >
          {shown}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              display: "flex",
              height: 8,
              width: 120,
              borderRadius: 9999,
              background: ACCENT,
            }}
          />
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 28,
              color: "rgba(255,255,255,0.7)",
            }}
          >
            <div style={{ display: "flex" }}>{footer ?? siteConfig.tagline}</div>
            <div style={{ display: "flex" }}>fgcsungas.org</div>
          </div>
        </div>
      </div>
    ),
    { ...ogSize },
  );
}
