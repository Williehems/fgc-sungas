"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

interface AdminHeaderProps {
  csrfToken: string;
}

const NAV_ITEMS = [
  { name: "Dashboard", href: "/admin", exact: true },
  { name: "Inbox", href: "/admin/submissions", exact: false },
  { name: "Subscribers", href: "/admin/subscribers", exact: false },
  { name: "Pictures", href: "/admin/pictures", exact: false },
  { name: "Records", href: "/admin/records", exact: false },
  { name: "Media", href: "/admin/media", exact: false },
  { name: "Events", href: "/admin/events", exact: false },
  { name: "Hymns", href: "/admin/hymns", exact: false },
  { name: "Leaders", href: "/admin/leaders", exact: false },
  { name: "Activity", href: "/admin/activity", exact: false },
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
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.06] bg-neutral-950/80 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-8">
          <Link
            href="/admin"
            className="group flex items-center gap-2.5 focus-visible:outline-none"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-[10px] font-bold text-white shadow-sm shadow-accent/25 transition-transform group-hover:scale-105">
              FG
            </span>
            <span className="text-sm font-semibold tracking-tight text-white">
              8th Kadiri
            </span>
          </Link>

          {/* Nav */}
          <nav className="hidden xl:flex items-center gap-0.5" aria-label="Admin Navigation">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-[13px] font-medium transition-all duration-150",
                    active
                      ? "bg-white/[0.08] text-white"
                      : "text-white/55 hover:bg-white/[0.05] hover:text-white/80",
                  )}
                >
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right */}
        <div className="flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[13px] text-white/55 hover:text-white hover:bg-white/[0.05] transition-colors"
          >
            View site
            <svg className="h-3 w-3 opacity-60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M7 17L17 7M7 7h10v10" /></svg>
          </Link>

          <form method="post" action="/admin/api/logout" className="inline">
            <input type="hidden" name="csrf" value={csrfToken} />
            <button
              type="submit"
              className="rounded-lg border border-white/[0.08] px-3 py-1.5 text-[13px] font-medium text-white/55 hover:border-accent/40 hover:text-brand-red hover:bg-accent/[0.08] transition-all duration-150"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>

      {/* Mobile nav */}
      <div className="relative xl:hidden border-t border-white/[0.06]">
        <div className="flex px-3 py-1.5 pr-8 overflow-x-auto gap-0.5">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium transition-all",
                  active
                    ? "bg-white/[0.08] text-white shadow-sm"
                    : "text-white/55 hover:text-white",
                )}
              >
                {item.name}
              </Link>
            );
          })}
        </div>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-neutral-950 to-transparent"
        />
      </div>
    </header>
  );
}
