"use client";

import { useState } from "react";
import { SERVICE_KEYS, type PublicService } from "@/lib/service-schedule";
import type { GivingDetails } from "@/lib/giving";

const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const SERVICE_LABEL: Record<(typeof SERVICE_KEYS)[number], string> = {
  sunday: "Sunday Service",
  midweek: "Midweek Service",
  bibleStudy: "Bible Study",
};

const GIVING_FIELDS: Array<{ key: keyof GivingDetails; label: string }> = [
  { key: "bankName", label: "Bank" },
  { key: "accountName", label: "Account name" },
  { key: "accountNumber", label: "Account number" },
];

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
  initialServices,
  initialGiving,
  initialLivestream,
  csrfToken,
}: {
  initialValues: Values;
  initialServices: PublicService[];
  initialGiving: GivingDetails;
  initialLivestream: string;
  csrfToken: string;
}) {
  const [values, setValues] = useState<Values>(initialValues);
  const [services, setServices] = useState<PublicService[]>(initialServices);
  const [giving, setGiving] = useState<GivingDetails>(initialGiving);
  const [livestream, setLivestream] = useState(initialLivestream);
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
      body: JSON.stringify({ ...values, services, giving, livestream }),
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

  const updateService = (index: number, patch: Partial<PublicService>) =>
    setServices((prev) =>
      prev.map((s, i) => (i === index ? { ...s, ...patch } : s)),
    );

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

      <section className="mt-8 border-t border-white/[0.08] pt-6">
        <h2 className="text-base font-semibold text-white">Giving details</h2>
        <p className="mt-1 text-xs leading-relaxed text-white/70">
          Shown on the Giving page. Leave them empty and the page says the
          details are not published yet.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {GIVING_FIELDS.map((field) => (
            <label
              key={field.key}
              className="block text-xs font-medium text-white/80"
            >
              {field.label}
              <input
                value={giving[field.key]}
                onChange={(e) =>
                  setGiving({ ...giving, [field.key]: e.target.value })
                }
                className={input}
              />
            </label>
          ))}
        </div>
      </section>

      <section className="mt-8 border-t border-white/[0.08] pt-6">
        <h2 className="text-base font-semibold text-white">Weekly services</h2>
        <p className="mt-1 text-xs leading-relaxed text-white/70">
          Shown on the home page, the Visit page and the footer. Write times
          like 8:00 AM. Leave the end time empty if it is not confirmed: the
          site never marks a service as live without one.
        </p>

        <ul className="mt-4 space-y-3">
          {services.map((s, i) => (
            <li
              key={i}
              className="rounded-lg border border-white/[0.08] bg-white/[0.02] p-3"
            >
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <label className="text-xs font-medium text-white/80">
                  Service
                  <select
                    value={s.serviceKey}
                    onChange={(e) =>
                      updateService(i, { serviceKey: e.target.value })
                    }
                    className={input}
                  >
                    {SERVICE_KEYS.map((k) => (
                      <option key={k} value={k}>
                        {SERVICE_LABEL[k]}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-medium text-white/80">
                  Day
                  <select
                    value={s.weekday}
                    onChange={(e) =>
                      updateService(i, { weekday: Number(e.target.value) })
                    }
                    className={input}
                  >
                    {WEEKDAYS.map((day, value) => (
                      <option key={day} value={value}>
                        {day}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-medium text-white/80">
                  Starts
                  <input
                    value={s.time}
                    onChange={(e) => updateService(i, { time: e.target.value })}
                    placeholder="8:00 AM"
                    className={input}
                  />
                </label>
                <label className="text-xs font-medium text-white/80">
                  Ends
                  <input
                    value={s.endTime ?? ""}
                    onChange={(e) =>
                      updateService(i, { endTime: e.target.value })
                    }
                    placeholder="12:00 PM"
                    className={input}
                  />
                </label>
              </div>
              <div className="mt-3 flex items-center justify-between gap-3">
                <label className="flex items-center gap-2 text-xs text-white/80">
                  <input
                    type="checkbox"
                    checked={s.online}
                    onChange={(e) =>
                      updateService(i, { online: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-white/20 bg-white/[0.05] accent-accent"
                  />
                  Also streamed online
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setServices((prev) => prev.filter((_, j) => j !== i))
                  }
                  className="text-xs font-medium text-accent hover:underline"
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={() =>
            setServices((prev) => [
              ...prev,
              {
                serviceKey: "sunday",
                weekday: 0,
                time: "8:00 AM",
                online: false,
              },
            ])
          }
          className="mt-3 rounded-lg border border-white/[0.12] px-3 py-1.5 text-xs font-medium text-white/80 transition hover:bg-white/[0.05] hover:text-white"
        >
          + Add a service
        </button>
      </section>

      <section className="mt-8 border-t border-white/[0.08] pt-6">
        <h2 className="text-base font-semibold text-white">Live stream</h2>
        <p className="mt-1 text-xs leading-relaxed text-white/70">
          A full https:// link (YouTube, Facebook, ...). It appears in the
          hero only while a service with a confirmed end time is on. Leave
          empty to hide it.
        </p>
        <label className="mt-4 block text-xs font-medium text-white/80">
          Stream URL
          <input
            type="url"
            value={livestream}
            onChange={(e) => setLivestream(e.target.value)}
            placeholder="https://www.youtube.com/live/..."
            className={input}
          />
        </label>
      </section>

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
