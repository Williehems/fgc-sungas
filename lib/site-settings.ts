import { siteConfig, type Social } from "@/lib/site-config";
import { getSiteSettings } from "@/lib/queries";
import {
  type GivingDetails,
  type GivingKey,
} from "@/lib/giving";
import { normalizeStreamUrl } from "@/lib/livestream";
import {
  parseServices,
  SERVICES_SETTING_KEY,
  type PublicService,
} from "@/lib/service-schedule";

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

/**
 * Weekly services for the home page, Visit page and footer. The static
 * schedule in lib/site-config.ts is the fallback; /admin/settings can override
 * it without a deploy. A database hiccup returns the fallback schedule.
 */
export async function getServices(): Promise<PublicService[]> {
  const saved = await getSiteSettings();
  return parseServices(saved[SERVICES_SETTING_KEY], siteConfig.services);
}

/**
 * Bank details for /give. Empty strings mean "not published yet"; the page
 * says so instead of showing a half-filled card.
 */
export async function getGivingDetails(): Promise<GivingDetails> {
  const saved = await getSiteSettings();
  const pick = (key: GivingKey) => (saved[key] ?? "").trim();
  return {
    bankName: pick("bankName"),
    accountName: pick("accountName"),
    accountNumber: pick("accountNumber"),
  };
}

/**
 * The church's livestream link, or null. The hero only shows it while a
 * service is actually live, so an old link never becomes a standing banner.
 */
export async function getLivestreamUrl(): Promise<string | null> {
  const saved = await getSiteSettings();
  return normalizeStreamUrl(saved.livestream);
}
