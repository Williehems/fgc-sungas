import { notFound } from "next/navigation";

// Any unmatched path under a valid locale lands here and renders the localised
// 404 boundary with the site chrome, instead of Next's unstyled default page.
export default function CatchAllNotFound(): never {
  notFound();
}
