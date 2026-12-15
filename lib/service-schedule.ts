import { z } from "zod";
import type { ScheduledService } from "@/lib/service-live";

/**
 * The weekly service schedule as the public pages consume it.
 *
 * Defaults live in lib/site-config.ts; whatever the church saves in
 * /admin/settings wins. The saved value is JSON in the site_settings table, so
 * it is validated on the way in (admin API) and on the way out (here): a
 * malformed row must never break the home page.
 */
export type PublicService = ScheduledService & { online: boolean };

export const SERVICES_SETTING_KEY = "services";

/** Service keys must exist under `services.*` in messages/*.json. */
export const SERVICE_KEYS = ["sunday", "midweek", "bibleStudy"] as const;

const ServiceSchema = z.object({
  serviceKey: z.enum(SERVICE_KEYS),
  weekday: z.number().int().min(0).max(6),
  time: z.string().trim().min(1).max(20),
  endTime: z.string().trim().max(20).optional(),
  online: z.boolean().optional().default(false),
});

export const ServicesSchema = z.array(ServiceSchema).max(12);

/** Parse the saved JSON; anything missing or malformed falls back to defaults. */
export function parseServices(
  raw: string | undefined | null,
  fallback: readonly PublicService[],
): PublicService[] {
  if (!raw?.trim()) return [...fallback];
  try {
    const parsed = ServicesSchema.safeParse(JSON.parse(raw));
    if (!parsed.success || parsed.data.length === 0) return [...fallback];
    return parsed.data.map((s) => ({
      ...s,
      endTime: s.endTime || undefined,
    }));
  } catch {
    return [...fallback];
  }
}
