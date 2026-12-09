import { parseHymnLyrics } from "@/lib/hymn-lyrics";

/**
 * Renders hymn lyrics as stanzas of lines instead of markdown.
 *
 * Lyrics are plain text, not markdown: a line starting "1." is a verse number,
 * and a single newline is a line break. Rendering one <p> per stanza (with
 * `whitespace-pre-line`) keeps the card compact while preserving every line.
 */
export function HymnLyrics({ lyrics }: { lyrics: string }) {
  const stanzas = parseHymnLyrics(lyrics);

  if (stanzas.length === 0) return null;

  return (
    <>
      {stanzas.map((stanza, index) => (
        <p
          key={index}
          className="mt-4 whitespace-pre-line leading-relaxed text-ink/80"
        >
          {stanza.lines.join("\n")}
        </p>
      ))}
    </>
  );
}
