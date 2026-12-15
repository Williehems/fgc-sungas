import QRCode from "qrcode";

/**
 * A small "scan to open on your phone" block: the page URL as an inline SVG QR
 * code, rendered on the server (no client JS, no extra request). Useful when
 * someone reads a sermon on a laptop and wants it on their phone, or when a
 * printed page should link back to the live site.
 *
 * Server component only: qrcode pulls in Node code, so this must never be
 * imported from a "use client" file.
 */
export async function QrCode({ url, label }: { url: string; label: string }) {
  const svg = await QRCode.toString(url, {
    type: "svg",
    margin: 1,
    errorCorrectionLevel: "M",
    color: { dark: "#1c2b3a", light: "#ffffff" },
  });

  return (
    <div className="no-print flex items-center gap-3 rounded-2xl border border-ink/10 bg-white p-3">
      <div
        aria-hidden
        className="h-20 w-20 shrink-0 [&>svg]:h-full [&>svg]:w-full"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      <p className="text-xs leading-relaxed text-ink/70">{label}</p>
    </div>
  );
}
