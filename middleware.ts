import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

// Phase 1: locale routing only. `/admin` and `/api` are deliberately excluded
// from the matcher so they stay unlocalized; the admin cookie guard is layered
// on here in Phase 4.
export default createMiddleware(routing);

export const config = {
  matcher: [
    // Everything except: Next internals, /api, the unlocalized /admin area,
    // and any path with a file extension (favicon.ico, church-logo.jpg, ...).
    "/((?!api|admin|_next|_vercel|.*\\..*).*)",
  ],
};
