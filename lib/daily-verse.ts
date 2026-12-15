import type { Translatable } from "@/lib/i18n-content";

// Verse of the day: one short scripture, the same for every visitor on a
// given day, with no database and no network call. The rotation is curated
// here rather than fetched from a Bible API so the page stays fast and can
// never show an unexpected passage.
//
// English is the KJV (public domain). `text` is translatable: add yo/pcm by
// filling those keys; visitors fall back to English until then.
export type DailyVerse = {
  /** Human reference, e.g. "Psalm 23:1". */
  reference: string;
  text: Translatable;
};

export const DAILY_VERSES: readonly DailyVerse[] = [
  { reference: "Psalm 23:1", text: { en: "The LORD is my shepherd; I shall not want." } },
  {
    reference: "John 3:16",
    text: {
      en: "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.",
    },
  },
  {
    reference: "Philippians 4:13",
    text: { en: "I can do all things through Christ which strengtheneth me." },
  },
  {
    reference: "Psalm 46:1",
    text: { en: "God is our refuge and strength, a very present help in trouble." },
  },
  {
    reference: "Proverbs 3:5-6",
    text: {
      en: "Trust in the LORD with all thine heart; and lean not unto thine own understanding. In all thy ways acknowledge him, and he shall direct thy paths.",
    },
  },
  {
    reference: "Isaiah 41:10",
    text: {
      en: "Fear thou not; for I am with thee: be not dismayed; for I am thy God: I will strengthen thee; yea, I will help thee.",
    },
  },
  {
    reference: "Matthew 11:28",
    text: {
      en: "Come unto me, all ye that labour and are heavy laden, and I will give you rest.",
    },
  },
  {
    reference: "Romans 8:28",
    text: {
      en: "And we know that all things work together for good to them that love God.",
    },
  },
  {
    reference: "Joshua 1:9",
    text: {
      en: "Be strong and of a good courage; be not afraid, neither be thou dismayed: for the LORD thy God is with thee whithersoever thou goest.",
    },
  },
  {
    reference: "Psalm 119:105",
    text: { en: "Thy word is a lamp unto my feet, and a light unto my path." },
  },
  {
    reference: "Jeremiah 29:11",
    text: {
      en: "For I know the thoughts that I think toward you, saith the LORD, thoughts of peace, and not of evil, to give you an expected end.",
    },
  },
  {
    reference: "Hebrews 11:1",
    text: {
      en: "Now faith is the substance of things hoped for, the evidence of things not seen.",
    },
  },
  {
    reference: "2 Corinthians 5:17",
    text: {
      en: "Therefore if any man be in Christ, he is a new creature: old things are passed away; behold, all things are become new.",
    },
  },
  {
    reference: "Psalm 121:1-2",
    text: {
      en: "I will lift up mine eyes unto the hills, from whence cometh my help. My help cometh from the LORD, which made heaven and earth.",
    },
  },
  {
    reference: "John 14:6",
    text: {
      en: "Jesus saith unto him, I am the way, the truth, and the life: no man cometh unto the Father, but by me.",
    },
  },
  {
    reference: "1 Peter 5:7",
    text: { en: "Casting all your care upon him; for he careth for you." },
  },
  {
    reference: "Psalm 34:8",
    text: {
      en: "O taste and see that the LORD is good: blessed is the man that trusteth in him.",
    },
  },
  {
    reference: "Isaiah 40:31",
    text: {
      en: "But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles.",
    },
  },
  {
    reference: "Ephesians 2:8",
    text: {
      en: "For by grace are ye saved through faith; and that not of yourselves: it is the gift of God.",
    },
  },
  {
    reference: "Psalm 27:1",
    text: {
      en: "The LORD is my light and my salvation; whom shall I fear?",
    },
  },
  {
    reference: "Revelation 21:4",
    text: {
      en: "And God shall wipe away all tears from their eyes; and there shall be no more death, neither sorrow, nor crying.",
    },
  },
];

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * The verse for `date`, rotating one per UTC day. UTC (not local time) so the
 * server render and every visitor agree on which day it is, and the choice is
 * stable across revalidations. Null only if the list is empty.
 */
export function verseForDate(
  date: Date,
  verses: readonly DailyVerse[] = DAILY_VERSES,
): DailyVerse | null {
  if (verses.length === 0) return null;
  const day = Math.floor(date.getTime() / MS_PER_DAY);
  // The modulo of a negative day (dates before 1970) must stay in range.
  const index = ((day % verses.length) + verses.length) % verses.length;
  return verses[index];
}
