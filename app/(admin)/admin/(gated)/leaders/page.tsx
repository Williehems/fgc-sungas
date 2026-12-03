import { cookies } from "next/headers";
import { AdminLeadersManager } from "@/components/admin-leaders-manager";
import { listLeaders } from "@/lib/queries";
import { AUTH_COOKIE, issueCsrfToken } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: "Leaders - FGC Admin",
  description: "Add and edit the leadership profiles shown on the About page.",
};

export default async function AdminLeadersPage() {
  const leaders = await listLeaders();
  const csrfToken = issueCsrfToken((await cookies()).get(AUTH_COOKIE)?.value ?? "");

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <header className="mb-6">
        <h1 className="text-2xl font-display text-white">Leaders</h1>
        <p className="mt-1 text-sm text-white/70">
          These appear in the leadership section of the public About page.
        </p>
      </header>
      <AdminLeadersManager initialLeaders={leaders} csrfToken={csrfToken} />
    </main>
  );
}
