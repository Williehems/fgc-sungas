"use client";

import type { ElementType, ReactNode } from "react";
import { useReveal } from "@/hooks/use-reveal";

type RevealProps = {
  children: ReactNode;
  /** Rendered element. Defaults to a plain <div>. */
  as?: ElementType;
  /** Extra classes merged after the base `reveal` class. */
  className?: string;
  /** Stagger the entrance by delaying the transition (ms). */
  delay?: number;
};

// Client wrapper so server components can opt a block into the scroll-reveal
// animation without themselves becoming client components. Mounting any Reveal
// activates the shared observer via useReveal(); it scans the whole document,
// so a single mounted Reveal animates every `.reveal` on the page.
export function Reveal({
  children,
  as: Tag = "div",
  className,
  delay,
}: RevealProps) {
  useReveal();

  return (
    <Tag
      className={className ? `reveal ${className}` : "reveal"}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </Tag>
  );
}
