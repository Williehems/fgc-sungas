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
    <main className="flex min-h-screen items-center justify-center bg-neutral-950 text-white">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm space-y-5 rounded-2xl bg-white/[0.03] p-8 ring-1 ring-white/10"
      >
        <h1 className="text-2xl font-display text-white">FGC Admin</h1>
        <p className="text-sm text-white/70">Sign in to manage the church website.</p>
        {error && (
          <p className="rounded-md bg-brand-red/20 px-3 py-2 text-sm text-white ring-1 ring-brand-red/40">
            {error}
          </p>
        )}
        <div className="space-y-1">
          <label htmlFor="password" className="text-sm text-white/70">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="w-full rounded-md bg-white/[0.06] px-3 py-2.5 text-white outline-none ring-1 ring-white/10 placeholder:text-white/40 focus:ring-brand-red/60"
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
