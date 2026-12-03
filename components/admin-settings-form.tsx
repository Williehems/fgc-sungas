"use client";

import { useState } from "react";

type Values = {
  phone: string;
  whatsapp: string;
  email: string;
  facebook: string;
  youtube: string;
};

const FIELDS: Array<{
  key: keyof Values;
  label: string;
  hint: string;
  type: string;
}> = [
  {
    key: "phone",
    label: "Phone number",
    hint: "Shown as a tap-to-call link. Leave empty to hide it.",
    type: "tel",
  },
  {
    key: "whatsapp",
    label: "WhatsApp number",
    hint: "Full number with country code, for example 2348012345678.",
    type: "text",
  },
  {
    key: "email",
    label: "Email address",
    hint: "Shown as a mail link. Leave empty to hide it.",
    type: "email",
  },
  {
    key: "facebook",
    label: "Facebook page URL",
    hint: "Full https:// link. Leave empty to hide it.",
    type: "url",
  },
  {
    key: "youtube",
    label: "YouTube channel URL",
    hint: "Full https:// link. Leave empty to hide it.",
    type: "url",
  },
];

export function AdminSettingsForm({
  initialValues,
  csrfToken,
}: {
  initialValues: Values;
  csrfToken: string;
}) {
  const [values, setValues] = useState<Values>(initialValues);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setSaving(true);
    setError(null);
    setMessage(null);
    const res = await fetch("/admin/api/settings", {
      method: "PUT",
      headers: { "content-type": "application/json", "x-csrf-token": csrfToken },
      body: JSON.stringify(values),
    });
    if (!res.ok) {
      setError((await res.text()) || "Save failed.");
      setSaving(false);
      return;
    }
    setMessage("Saved. The public site will show the new details shortly.");
    setSaving(false);
  }

  const input =
    "mt-1 w-full rounded-lg border border-white/[0.10] bg-white/[0.03] px-3 py-2 text-sm text-white focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30";

  return (
    <div className="rounded-xl bg-white/[0.03] p-5 ring-1 ring-white/[0.06]">
      <p className="text-sm text-white/70">
        These details appear on the Contact page and in the footer. Anything left
        empty stays hidden, so the site never shows a guessed phone number or
        handle.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {FIELDS.map((field) => (
          <label key={field.key} className="block text-sm font-medium text-white">
            {field.label}
            <input
              type={field.type}
              value={values[field.key]}
              onChange={(e) =>
                setValues({ ...values, [field.key]: e.target.value })
              }
              className={input}
            />
            <span className="mt-1 block text-xs font-normal text-white/70">
              {field.hint}
            </span>
          </label>
        ))}
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-brand-red/20 px-3 py-2 text-sm text-white ring-1 ring-brand-red/30">
          {error}
        </p>
      )}
      {message && (
        <p className="mt-4 rounded-lg bg-brand-blue/20 px-3 py-2 text-sm text-white ring-1 ring-brand-blue/30">
          {message}
        </p>
      )}

      <button
        type="button"
        onClick={save}
        disabled={saving}
        className="mt-5 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
      >
        {saving ? "Saving..." : "Save settings"}
      </button>
    </div>
  );
}
