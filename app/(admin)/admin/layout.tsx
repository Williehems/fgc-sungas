import type { Metadata } from "next";
import type { ReactNode } from "react";
import { siteUrl } from "@/lib/site-url";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/poppins/800.css";
import "@fontsource-variable/playfair-display/wght.css";
import "@fontsource-variable/playfair-display/wght-italic.css";
import "@fontsource-variable/noto-sans/wght.css";
import "@fontsource-variable/noto-serif/wght.css";
import "../../globals.css";

// Root layout for the admin subtree. Separate from the public root layout so
// `/admin` can (a) stay `lang="en"` regardless of the visitor's locale and
// (b) opt out of indexing without leaking a `noindex` onto public pages.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "FGC Admin",
    template: "%s | FGC Admin",
  },
  description: "Content administration for Foursquare Gospel Church, Sungas.",
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-neutral-950 text-white antialiased">{children}</body>
    </html>
  );
}

