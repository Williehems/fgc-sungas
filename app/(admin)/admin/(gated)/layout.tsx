import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { AUTH_COOKIE, issueCsrfToken, verifySession } from "@/lib/auth";
import { AdminHeader } from "@/components/admin-header";
import { AdminCsrfProvider } from "@/components/admin-csrf";
import "../../admin.css";

/**
 * Auth gate for every authenticated `/admin/*` route.
 *
 * Why a route group `(gated)`? `/admin/login` (public) and the `/admin/api/*`
 * auth handlers must stay OUTSIDE this gate — otherwise the login form and the
 * login API would be unreachable (redirect loop). Everything that needs auth
 * lives under `app/admin/(gated)/` and is wrapped here.
 *
 * `force-dynamic` + `nodejs` runtime: cookies() must read the live request
 * cookie at request time, never at build time (where it is undefined and a
 * naive gate would either infinite-redirect or prerender-fail).
 */
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const revalidate = 0;

export default async function AdminGateLayout({
  children,
}: {
  children: ReactNode;
}) {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  if (!verifySession(token)) {
    redirect("/admin/login");
  }

  const csrfToken = issueCsrfToken(token);

  return (
    <AdminCsrfProvider token={csrfToken}>
      <div className="dark min-h-screen bg-neutral-950 flex flex-col font-sans text-white">
        <AdminHeader csrfToken={csrfToken} />
        <div className="flex-1">{children}</div>
      </div>
    </AdminCsrfProvider>
  );
}
