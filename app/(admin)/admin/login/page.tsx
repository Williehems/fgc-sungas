"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const password = (
      e.currentTarget.elements.namedItem("password") as HTMLInputElement
    ).value;
    try {
      const res = await fetch("/admin/api/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        router.replace("/admin");
      } else {
        setError("Invalid credentials");
      }
    } catch {
      setError("Could not reach server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-ink text-cloud">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm space-y-5 rounded-xl bg-band-slate p-8 ring-1 ring-cloud/10"
      >
        <h1 className="text-2xl font-display text-cloud">FGC Admin</h1>
        {error && <p className="text-sm text-brand-red">{error}</p>}
        <div className="space-y-1">
          <label htmlFor="password" className="text-sm text-cloud/60">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="w-full rounded-md bg-ink/60 px-3 py-2.5 text-cloud outline-none ring-1 ring-cloud/20 placeholder:text-cloud/40 focus:ring-brand-red/60"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-accent py-2.5 font-medium text-white disabled:opacity-60"
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}
