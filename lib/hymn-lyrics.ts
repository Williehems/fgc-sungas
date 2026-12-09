// Hymn lyrics are stored as plain text by the admin editor, but the data is
// messier than markdown: some entries use single newlines between lines, some
// put a blank line between every line, and verse numbers are written as "1.",
// "1)", "1 ." or even "1.Jesus". This parser normalises white space and labels
// only — every word and the line order are preserved.
//
// The page uses this instead of the markdown renderer so a leading "1." is a
// verse label rather than the start of an ordered list, and so each lyric line
// stays on its own line instead of being collapsed into one paragraph.

export type HymnStanza = {
  lines: string[];
};

type Piece = {
  text: string;
  startsStanza: boolean;
};

type LineGroup = {
  pieces: Piece[];
  blanksBefore: number;
};

const VERSE_LABEL = /^(\d{1,2})\s*[.)]\s*/;
const CHORUS_ONLY = /^chorus\s*:$/i;
const CHORUS_PREFIX = /^chorus\s*:\s*(.+)$/i;
const CHORUS_SUFFIX = /^(.+?)\s+chorus\s*:\s*$/i;

// Admin-authored lyrics also contain section labels written as markdown:
// "**Chorus:**", "**Verse 1:**", "Chorus (English):", or bare "Chorus". They are
// labels, not body text; strip the bold markers and give them their own line.
const SECTION_WORD = "(?:verse|chorus|refrain|bridge)";
const BOLD_SECTION_LABEL = new RegExp(
  `^\\*\\*(${SECTION_WORD}(?:\\s+\\d+)?(?:\\s*\\([^)]*\\))?)\\s*:?\\*\\*\\s*(.*)$`,
  "i",
);
const SECTION_LABEL = new RegExp(
  `^(${SECTION_WORD}(?:\\s+\\d+)?(?:\\s*\\([^)]*\\))?)\\s*:\\s*(.*)$`,
  "i",
);
const SECTION_LABEL_ONLY = new RegExp(
  `^(${SECTION_WORD}(?:\\s+\\d+)?(?:\\s*\\([^)]*\\))?)\\s*:?$`,
  "i",
);

// Some admin entries lost their line breaks entirely: a whole stanza is stored
// as "line one, Line two, Line three." We only unmerge long lines, and only at
// punctuation followed by a capital (or the next verse number). The length
// guards keep short phrases such as "Glory to God, Hallelujah!" or
// "Grace, grace, God's grace," on one line. No character is removed.
const UNMERGE_MIN_LENGTH = 35;
const UNMERGE_MIN_FRAGMENT = 20;
const UNMERGE_BREAK =
  /([.,;!?])(\s+)(?=(?:\d{1,2}\s*[.)]\s+)?[A-Z"“”])/g;

function clean(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function sectionLabel(text: string): string {
  const label = clean(text);
  return label.endsWith(":") ? label : `${label}:`;
}

function unmergeLine(line: string): string[] {
  if (line.length < UNMERGE_MIN_LENGTH) return [line];

  const parts: string[] = [];
  let start = 0;
  UNMERGE_BREAK.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = UNMERGE_BREAK.exec(line))) {
    const end = match.index + 1;
    const fragment = clean(line.slice(start, end));

    if (fragment.length < UNMERGE_MIN_FRAGMENT) continue;

    parts.push(fragment);
    start = end + match[2].length;
  }

  parts.push(clean(line.slice(start)));
  return parts.filter(Boolean);
}

// "Chorus:" belongs on its own line. It is normally a complete line, but the
// source data sometimes leaves it stuck to the end of a verse line (or, less
// often, at the start of one with the chorus text after it).
function splitChorus(text: string): string[] {
  if (CHORUS_ONLY.test(text)) return ["Chorus:"];

  const prefix = CHORUS_PREFIX.exec(text);
  if (prefix) return ["Chorus:", clean(prefix[1])];

  const suffix = CHORUS_SUFFIX.exec(text);
  if (suffix) return [clean(suffix[1]), "Chorus:"];

  return [text];
}

function parseLine(rawLine: string): Piece[] {
  const line = clean(rawLine);
  if (!line) return [];

  const boldLabel = BOLD_SECTION_LABEL.exec(line);
  if (boldLabel) {
    const rest = clean(boldLabel[2]);
    return [
      { text: sectionLabel(boldLabel[1]), startsStanza: true },
      ...(rest ? parseLine(rest) : []),
    ];
  }

  const labelWithText = SECTION_LABEL.exec(line);
  if (labelWithText) {
    const rest = clean(labelWithText[2]);
    return [
      { text: sectionLabel(labelWithText[1]), startsStanza: true },
      ...(rest ? parseLine(rest) : []),
    ];
  }

  const labelOnly = SECTION_LABEL_ONLY.exec(line);
  if (labelOnly) {
    return [{ text: sectionLabel(labelOnly[1]), startsStanza: true }];
  }

  const label = VERSE_LABEL.exec(line);

  if (!label) {
    return splitChorus(line).map((text) => ({
      text,
      startsStanza: text === "Chorus:",
    }));
  }

  const number = `${label[1]}.`;
  const body = clean(line.slice(label[0].length));

  if (!body) return [{ text: number, startsStanza: true }];

  const bodyParts = splitChorus(body);

  // A line consisting only of a label followed by "Chorus:" is degenerate but
  // possible; keep both labels instead of gluing them together.
  if (bodyParts[0] === "Chorus:") {
    return [
      { text: number, startsStanza: true },
      ...bodyParts.map((text) => ({
        text,
        startsStanza: text === "Chorus:",
      })),
    ];
  }

  return [
    { text: `${number} ${bodyParts[0]}`, startsStanza: true },
    ...bodyParts.slice(1).map((text) => ({
      text,
      startsStanza: text === "Chorus:",
    })),
  ];
}

/**
 * Turns stored hymn lyrics into stanzas of individual lines.
 *
 * - Single newlines stay line breaks inside a stanza.
 * - A long comma-joined source line is split at clause capitals ("...Jesus,
 *   All our sins...") so the words keep their line shape.
 * - Blank lines separate stanzas, except when the text uses a blank line
 *   between *every* line. When blank gaps outnumber ordinary adjacent lines and
 *   the source lines are single lyric lines, the blank lines are treated as
 *   soft line separators instead; verse labels, "Chorus:" lines and double
 *   blank lines still start a new stanza.
 * - Verse labels are normalised to "1.", "2.", ... and no longer look like
 *   markdown ordered-list markers.
 */
export function parseHymnLyrics(raw: string): HymnStanza[] {
  if (!raw || !raw.trim()) return [];

  const normalized = raw
    .replace(/\r\n?/g, "\n")
    .replace(/\u00a0/g, " ")
    .replace(/[\u200b-\u200d\ufeff]/g, "");

  const rawLines = normalized.split("\n");

  // Measure gaps on the original lines and expand comma-joined lines once.
  // If most adjacent source lines are blank-separated *and* a source line is
  // typically just one lyric line, the entry uses the pathological "blank line
  // between every line" layout. A hymn whose source lines expand into several
  // lyric lines is instead using blanks to separate real stanzas.
  type SourceLine = { segments: string[]; blanksBefore: number };

  const sourceLines: SourceLine[] = [];
  let blankGaps = 0;
  let adjacentGaps = 0;
  let segmentCount = 0;
  let pendingBlanks = 0;
  let hasPreviousLine = false;

  for (const rawLine of rawLines) {
    const line = clean(rawLine);

    if (!line) {
      // Ignore blank lines before the first real line; count the rest as the
      // gap in front of the next line.
      if (hasPreviousLine) pendingBlanks += 1;
      continue;
    }

    if (hasPreviousLine) {
      if (pendingBlanks > 0) blankGaps += 1;
      else adjacentGaps += 1;
    }

    const segments = unmergeLine(line);
    sourceLines.push({ segments, blanksBefore: pendingBlanks });
    segmentCount += segments.length;
    pendingBlanks = 0;
    hasPreviousLine = true;
  }

  const averageSegments =
    sourceLines.length > 0 ? segmentCount / sourceLines.length : 1;

  // In the pathological layout, blanks cannot mean "new stanza", or every line
  // becomes its own paragraph. Keep them as line breaks and rely on labels,
  // "Chorus:" lines and double blanks for stanza boundaries.
  const looseLayout =
    blankGaps > adjacentGaps &&
    blankGaps + adjacentGaps >= 3 &&
    averageSegments < 2;

  const groups: LineGroup[] = [];

  for (const sourceLine of sourceLines) {
    sourceLine.segments.forEach((segment, index) => {
      const pieces = parseLine(segment);
      if (pieces.length === 0) return;
      groups.push({
        pieces,
        blanksBefore: index === 0 ? sourceLine.blanksBefore : 0,
      });
    });
  }

  const stanzas: string[][] = [];
  let current: string[] = [];

  for (const group of groups) {
    const first = group.pieces[0];

    const breakBefore =
      current.length > 0 &&
      (first.startsStanza ||
        (!looseLayout && group.blanksBefore > 0) ||
        (looseLayout && group.blanksBefore >= 2));

    if (breakBefore) {
      stanzas.push(current);
      current = [];
    }

    for (const piece of group.pieces) {
      // A chorus label attached to the end of a line starts its own stanza,
      // even though it arrived in the same source line.
      if (piece.startsStanza && current.length > 0 && piece !== first) {
        stanzas.push(current);
        current = [];
      }
      current.push(piece.text);
    }
  }

  if (current.length > 0) stanzas.push(current);

  return stanzas.map((lines) => ({ lines }));
}
