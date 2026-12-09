import { parseHymnLyrics } from "../lib/hymn-lyrics";

describe("parseHymnLyrics", () => {
  test("keeps single-newline verse lines as separate lines in one stanza", () => {
    const lyrics = [
      "1. What a friend we have in Jesus,",
      "All our sins and griefs to bear,",
      "What a privilege to carry",
      "Everything to him in prayer.",
    ].join("\n");

    expect(parseHymnLyrics(lyrics)).toEqual([
      {
        lines: [
          "1. What a friend we have in Jesus,",
          "All our sins and griefs to bear,",
          "What a privilege to carry",
          "Everything to him in prayer.",
        ],
      },
    ]);
  });

  test("collapses a blank line between every line but keeps verse labels as stanza breaks", () => {
    const lyrics = [
      "1. Jesus keeps me near the cross,",
      "",
      "There a precious fountain,",
      "",
      "Free to all, a healing stream,",
      "",
      "2. Near the cross I'll watch and wait,",
      "",
      "Hoping, trusting ever,",
    ].join("\n");

    expect(parseHymnLyrics(lyrics)).toEqual([
      {
        lines: [
          "1. Jesus keeps me near the cross,",
          "There a precious fountain,",
          "Free to all, a healing stream,",
        ],
      },
      {
        lines: ["2. Near the cross I'll watch and wait,", "Hoping, trusting ever,"],
      },
    ]);
  });

  test('recognises "1.Jesus" as a verse label with no space after the dot', () => {
    const lyrics = [
      "1.Jesus keeps me near the cross,",
      "There a precious fountain,",
    ].join("\n");

    expect(parseHymnLyrics(lyrics)).toEqual([
      {
        lines: [
          "1. Jesus keeps me near the cross,",
          "There a precious fountain,",
        ],
      },
    ]);
  });

  test("moves a Chorus: stuck to the end of a line onto its own line", () => {
    const lyrics = [
      "Flows from Calvary's mountain. Chorus:",
      "In the cross, in the cross,",
      "Be my glory ever;",
    ].join("\n");

    expect(parseHymnLyrics(lyrics)).toEqual([
      { lines: ["Flows from Calvary's mountain."] },
      {
        lines: [
          "Chorus:",
          "In the cross, in the cross,",
          "Be my glory ever;",
        ],
      },
    ]);
  });

  test("keeps a plain stanza with no verse number together", () => {
    const lyrics = [
      "Can we find a friend so faithful,",
      "Who will all our sorrows share?",
      "Jesus knows our every weakness,",
      "Take it to the Lord in prayer.",
    ].join("\n");

    expect(parseHymnLyrics(lyrics)).toEqual([
      {
        lines: [
          "Can we find a friend so faithful,",
          "Who will all our sorrows share?",
          "Jesus knows our every weakness,",
          "Take it to the Lord in prayer.",
        ],
      },
    ]);
  });

  test("keeps real stanza breaks separated by a blank line", () => {
    const lyrics = [
      "1. First verse line one,",
      "First verse line two,",
      "",
      "Plain second verse line one,",
      "Plain second verse line two,",
    ].join("\n");

    expect(parseHymnLyrics(lyrics)).toEqual([
      {
        lines: ["1. First verse line one,", "First verse line two,"],
      },
      {
        lines: [
          "Plain second verse line one,",
          "Plain second verse line two,",
        ],
      },
    ]);
  });

  test('normalises the "1 ." and "1)" verse label forms', () => {
    expect(parseHymnLyrics("1 . First line\nsecond line")).toEqual([
      { lines: ["1. First line", "second line"] },
    ]);

    expect(parseHymnLyrics("1) First line\nsecond line")).toEqual([
      { lines: ["1. First line", "second line"] },
    ]);
  });

  test("preserves a Chorus: split by two blank lines as its own stanza", () => {
    const lyrics = [
      "Verse line one,",
      "Verse line two,",
      "",
      "",
      "Chorus:",
      "Chorus line one,",
      "Chorus line two,",
    ].join("\n");

    expect(parseHymnLyrics(lyrics)).toEqual([
      { lines: ["Verse line one,", "Verse line two,"] },
      {
        lines: ["Chorus:", "Chorus line one,", "Chorus line two,"],
      },
    ]);
  });

  test("breaks a long comma-joined source line at clause capitals", () => {
    const lyrics =
      "1. What a friend we have in Jesus, All our sins and griefs to bear, " +
      "What a privilege to carry, Everything to him in prayer.";

    expect(parseHymnLyrics(lyrics)).toEqual([
      {
        lines: [
          "1. What a friend we have in Jesus,",
          "All our sins and griefs to bear,",
          "What a privilege to carry,",
          "Everything to him in prayer.",
        ],
      },
    ]);
  });

  test("does not split short exclamations inside a long line", () => {
    const lyrics =
      "1. We are never, never weary of the grand old song; " +
      "Glory to God, Hallelujah! We can sing it loud as ever, " +
      "With our faith more strong.";

    expect(parseHymnLyrics(lyrics)).toEqual([
      {
        lines: [
          "1. We are never, never weary of the grand old song;",
          "Glory to God, Hallelujah!",
          "We can sing it loud as ever,",
          "With our faith more strong.",
        ],
      },
    ]);
  });

  test("keeps long whole-stanza lines separated by blank lines as stanzas", () => {
    const lyrics = [
      "1. What a friend we have in Jesus, All our sins and griefs to bear, " +
        "What a privilege to carry, Everything to him in prayer.",
      "",
      "2. Have we trials and temptation? Is there trouble anywhere? " +
        "We should never be discourages, Take it to the Lord in prayer,",
      "",
      "Can we find a friend so faithful? Who will all our sorrows share? " +
        "Jesus knows our every weakness, Take it to the Lord in prayer.",
    ].join("\n");

    expect(parseHymnLyrics(lyrics)).toEqual([
      {
        lines: [
          "1. What a friend we have in Jesus,",
          "All our sins and griefs to bear,",
          "What a privilege to carry,",
          "Everything to him in prayer.",
        ],
      },
      {
        lines: [
          "2. Have we trials and temptation?",
          "Is there trouble anywhere?",
          "We should never be discourages,",
          "Take it to the Lord in prayer,",
        ],
      },
      {
        lines: [
          "Can we find a friend so faithful?",
          "Who will all our sorrows share?",
          "Jesus knows our every weakness,",
          "Take it to the Lord in prayer.",
        ],
      },
    ]);
  });

  test("returns no stanzas for empty or whitespace-only lyrics", () => {
    expect(parseHymnLyrics("")).toEqual([]);
    expect(parseHymnLyrics("  \n\n \t \r\n")).toEqual([]);
  });
});
