import { siteConfig, type Social } from "@/lib/site-config";
import { getSiteSettings } from "@/lib/queries";

/**
 * Contact channels for the public site.
 *
 * The static values in lib/site-config.ts are the fallback. Anything Williams
 * saves in /admin/settings wins, and an empty saved value hides that channel.
 * A database hiccup returns the fallback instead of breaking the page.
 */
export async function getContactSettings(): Promise<Social> {
  const saved = await getSiteSettings();
  const pick = (key: keyof Social) => {
    const value = saved[key];
    return (value === undefined ? siteConfig.social[key] : value).trim();
  };

  return {
    facebook: pick("facebook"),
    youtube: pick("youtube"),
    whatsapp: pick("whatsapp"),
    email: pick("email"),
    phone: pick("phone"),
  };
}
