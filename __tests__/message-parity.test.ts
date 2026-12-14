import { readFileSync } from "node:fs";
import { join } from "node:path";

// Guards the trilingual promise: next-intl's deepMerge silently substitutes
// English for a missing key, so a locale can look complete while whole sections
// render in English. Fail the suite instead.
const MESSAGES = join(__dirname, "..", "messages");

function read(locale: string): Record<string, unknown> {
  return JSON.parse(readFileSync(join(MESSAGES, `${locale}.json`), "utf8"));
}

function leaves(
  value: Record<string, unknown>,
  prefix = "",
): Map<string, string> {
  const out = new Map<string, string>();
  for (const [key, entry] of Object.entries(value)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (entry && typeof entry === "object") {
      for (const [k, v] of leaves(entry as Record<string, unknown>, path)) {
        out.set(k, v);
      }
    } else {
      out.set(path, String(entry));
    }
  }
  return out;
}

const en = leaves(read("en"));

function placeholders(text: string): string[] {
  return [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
}

describe.each(["yo", "pcm"])("messages/%s.json", (locale) => {
  const messages = leaves(read(locale));

  it("defines every English key", () => {
    const missing = [...en.keys()].filter((key) => !messages.has(key));
    expect(missing).toEqual([]);
  });

  it("has no keys English does not define", () => {
    const orphans = [...messages.keys()].filter((key) => !en.has(key));
    expect(orphans).toEqual([]);
  });

  it("keeps the same {placeholders} per key", () => {
    const mismatched = [...en.entries()]
      .filter(([key, english]) => {
        const translated = messages.get(key);
        return (
          translated !== undefined &&
          placeholders(english).join() !== placeholders(translated).join()
        );
      })
      .map(([key]) => key);
    expect(mismatched).toEqual([]);
  });

  it("has no empty translations", () => {
    const empty = [...messages.entries()]
      .filter(([, value]) => value.trim().length === 0)
      .map(([key]) => key);
    expect(empty).toEqual([]);
  });
});
