import { cookies } from "next/headers";
import { AdminSubmissionsInbox } from "@/components/admin-submissions-inbox";
import { AUTH_COOKIE, issueCsrfToken } from "@/lib/auth";
import { listSubmissions } from "@/lib/queries";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: "Inbox — FGC Admin",
  description: "Prayer requests, visitor cards and messages from the public site.",
};

export default async function AdminSubmissionsPage() {
  const submissions = await listSubmissions();
  const csrfToken = issueCsrfToken(
    (await cookies()).get(AUTH_COOKIE)?.value ?? "",
  );

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-6">
        <h1 className="text-2xl font-display font-semibold text-white">
          Inbox
        </h1>
        <p className="mt-1 text-xs text-white/70">
          Prayer requests, first-time visitors and general messages from the
          public site.
        </p>
      </header>

      <AdminSubmissionsInbox initial={submissions} csrfToken={csrfToken} />
    </main>
  );
}
