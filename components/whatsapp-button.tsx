import { getTranslations } from "next-intl/server";
import { siteConfig } from "@/lib/site-config";
import { WhatsAppIcon } from "@/components/social-icons";

// Floating tap-to-chat button, fixed bottom-right. Renders only when a WhatsApp
// number is configured (site-config.social.whatsapp), so it stays hidden until
// the church supplies one. The number is stripped to digits for the wa.me link.
export async function WhatsAppButton({ locale }: { locale: string }) {
  // `siteConfig.social.whatsapp` is typed as a plain string (see
  // lib/site-config.ts), so no cast is needed for the guard below.
  const number = siteConfig.social.whatsapp;
  if (!number) return null;

  const t = await getTranslations({ locale, namespace: "nav" });
  const label = t("contact");
  const href = `https://wa.me/${number.replace(/[^\d]/g, "")}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="fixed right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-ink/20 transition hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
      style={{ bottom: "max(1.25rem, calc(env(safe-area-inset-bottom) + 0.75rem))" }}
    >
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}
