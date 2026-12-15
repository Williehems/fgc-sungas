import { cookies } from "next/headers";
import { AdminSubscribersList } from "@/components/admin-subscribers-list";
import { AUTH_COOKIE, issueCsrfToken } from "@/lib/auth";
import { listSubscribers } from "@/lib/queries";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: "Subscribers — FGC Admin",
  description: "Email addresses collected by the newsletter signup.",
};

export default async function AdminSubscribersPage() {
  const subscribers = await listSubscribers();
  const csrfToken = issueCsrfToken(
    (await cookies()).get(AUTH_COOKIE)?.value ?? "",
  );

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-6">
        <h1 className="text-2xl font-display font-semibold text-white">
          Subscribers
        </h1>
        <p className="mt-1 text-xs text-white/70">
          Email addresses from the newsletter signup in the site footer.
          Exporting the list gives you a CSV you can paste into your mail tool.
        </p>
      </header>

      <AdminSubscribersList initial={subscribers} csrfToken={csrfToken} />
    </main>
  );
}
