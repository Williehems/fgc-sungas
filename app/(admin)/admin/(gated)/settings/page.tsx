import { cookies } from "next/headers";
import { AdminSettingsForm } from "@/components/admin-settings-form";
import {
  getContactSettings,
  getGivingDetails,
  getLivestreamUrl,
  getServices,
} from "@/lib/site-settings";
import { AUTH_COOKIE, issueCsrfToken } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: "Site Settings - FGC Admin",
  description: "Edit the contact details shown on the public site.",
};

export default async function AdminSettingsPage() {
  const [contact, services, giving, livestream] = await Promise.all([
    getContactSettings(),
    getServices(),
    getGivingDetails(),
    getLivestreamUrl(),
  ]);
  const csrfToken = issueCsrfToken((await cookies()).get(AUTH_COOKIE)?.value ?? "");

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <header className="mb-6">
        <h1 className="text-2xl font-display text-white">Site settings</h1>
        <p className="mt-1 text-sm text-white/70">
          Contact details for the public site.
        </p>
      </header>
      <AdminSettingsForm
        initialValues={contact}
        initialServices={services}
        initialGiving={giving}
        initialLivestream={livestream ?? ""}
        csrfToken={csrfToken}
      />
    </main>
  );
}
