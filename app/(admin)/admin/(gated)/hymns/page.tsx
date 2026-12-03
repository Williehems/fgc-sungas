import { cookies } from "next/headers";
import { AdminHymnsManager } from "@/components/admin-hymns-manager";
import { listHymns } from "@/lib/queries";
import { AUTH_COOKIE, issueCsrfToken } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: "Hymns - FGC Admin",
  description: "Add and edit the hymns shown on the public site.",
};

export default async function AdminHymnsPage() {
  const hymns = await listHymns();
  const csrfToken = issueCsrfToken((await cookies()).get(AUTH_COOKIE)?.value ?? "");

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <header className="mb-6">
        <h1 className="text-2xl font-display text-white">Hymns</h1>
        <p className="mt-1 text-sm text-white/70">
          These appear on the public Hymns page in every language.
        </p>
      </header>
      <AdminHymnsManager initialHymns={hymns} csrfToken={csrfToken} />
    </main>
  );
}
