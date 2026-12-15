import { z } from "zod";

/**
 * Giving details shown on /give.
 *
 * The church's bank details are not in the repo: Williams enters them in
 * /admin/settings and they live in the site_settings table (one flat key per
 * field; read with getGivingDetails in lib/site-settings.ts). Until then the
 * page says they are not published yet instead of showing a guessed account.
 *
 * Kept free of database imports so the schema stays unit-testable.
 */
export type GivingDetails = {
  bankName: string;
  accountName: string;
  accountNumber: string;
};

/** Flat site_settings keys, one per field. */
export const GIVING_KEYS = ["bankName", "accountName", "accountNumber"] as const;
export type GivingKey = (typeof GIVING_KEYS)[number];

export const GivingSchema = z.object({
  bankName: z.string().trim().max(100).default(""),
  accountName: z.string().trim().max(100).default(""),
  accountNumber: z.string().trim().max(40).default(""),
});
