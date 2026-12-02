"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

interface AdminHeaderProps {
  csrfToken: string;
}

const NAV_ITEMS = [
  { name: "Dashboard", href: "/admin", exact: true },
  { name: "Pictures", href: "/admin/pictures", exact: false },
  { name: "Records", href: "/admin/records", exact: false },
  { name: "Media", href: "/admin/media", exact: false },
  { name: "Events", href: "/admin/events", exact: false },
  { name: "Hymns", href: "/admin/hymns", exact: false },
  { name: "Leaders", href: "/admin/leaders", exact: false },
  { name: "Settings", href: "/admin/settings", exact: false },
];

export function AdminHeader({ csrfToken }: AdminHeaderProps) {
  const pathname = usePathname();

  function isActive(href: string, exact: boolean) {
    if (exact) {
      return pathname === href;
    }
    return pathname.startsWith(href);
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-ink/10 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand / Title */}
        <div className="flex items-center gap-6">
          <Link
            href="/admin"
            className="group flex items-center gap-2 text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-red text-xs font-bold text-white shadow-sm transition-transform group-hover:scale-105">
              FGC
            </span>
            <div className="flex flex-col">
              <span className="text-sm font-semibold tracking-tight text-ink">
                FGC Admin
              </span>
              <span className="text-[11px] font-medium text-ink/50 leading-none">
                8th Kadiri, Bariga
              </span>
            </div>
          </Link>

          {/* Navigation Links (Desktop) */}
          <nav className="hidden md:flex items-center space-x-1" aria-label="Admin Navigation">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red",
                    active
                      ? "bg-ink/5 text-ink font-semibold"
                      : "text-ink/65 hover:bg-ink/[0.03] hover:text-ink",
                  )}
                >
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium text-ink/70 hover:text-ink hover:bg-ink/5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
          >
            <span>Public Site</span>
            <span aria-hidden="true">↗</span>
          </Link>

          <div className="h-4 w-px bg-ink/10 hidden sm:block" aria-hidden="true" />

          {/* Sign Out Form */}
          <form method="post" action="/admin/api/logout" className="inline">
            <input type="hidden" name="csrf" value={csrfToken} />
            <button
              type="submit"
              className="rounded-md border border-ink/15 px-3 py-1.5 text-xs font-medium text-ink/75 hover:border-brand-red/40 hover:bg-brand-red/5 hover:text-brand-red transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>

      {/* Mobile Navigation Sub-bar */}
      <div className="relative md:hidden border-t border-ink/5 bg-ink/[0.02]">
        <div className="flex px-4 py-1.5 pr-8 overflow-x-auto space-x-1">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                  active
                    ? "bg-white text-ink shadow-sm font-semibold ring-1 ring-ink/10"
                    : "text-ink/65 hover:text-ink",
                )}
              >
                {item.name}
              </Link>
            );
          })}
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-white/95 to-transparent"
        />
      </div>
    </header>
  );
}
